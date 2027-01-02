/* IsshyNice carousel: shared logic for every slider that shows one slide at a time
   (banner slider, announcement messages). Rows of cards use isshynice-card-slider.
   It handles previous / next, tabs, arrow keys, swipe and drag, looping, the
   counter, screen reader announcements and the theme editor. It never
   autoplays (brand guide §11). All motion is CSS (isshynice-carousel.css); this
   script only moves classes, attributes and two variables.

   Use without any script of your own:
     <isshynice-carousel class="isshynice-carousel" data-transition="fade" data-loop="true"
       data-status="Slide [index] of 3" data-counter="[index] / 3">
       <div class="isshynice-carousel__slides" data-slides>
         <div class="isshynice-carousel__slide is-active" data-slide>…</div>
         <div class="isshynice-carousel__slide" data-slide inert>…</div>
       </div>
       <button type="button" data-step="-1">…</button>    previous
       <button type="button" data-step="1">…</button>     next
       <button type="button" data-slide-to="0">…</button> optional tabs
       <p data-counter-text aria-hidden="true"></p>       optional counter, one or more
       <span data-next-up="1">…</span>                    optional, one per slide:
                                                          only the coming slide's shows
                                                          (data-prev-up: the one before)
       <p class="visually-hidden" aria-live="polite" data-slide-status></p>
     </isshynice-carousel>
   data-transition: fade (default) or slide. data-loop: true (default) or
   false. Texts come from the locale files through the data attributes.
   data-nudge="hero" (optional, Slide mode, touch screens): a one-time hint
   that there is more, once per visit for each name.

   Need more? Extend it:
     class MySlider extends window.IsshyNiceCarousel {
       onChange(index, previous) {} // after every slide change
       onInteract() {}              // the shopper used a control, key or swipe
     }
   Load with defer from the section that renders it, before the section's own
   script. Loading it twice is safe. */

if (!customElements.get('isshynice-carousel')) {
  class IsshyNiceCarousel extends HTMLElement {
    static SWIPE_MIN = 50; // px a swipe or drag must travel to change slide
    static FLICK_SPEED = 0.5; // px per ms: a quick flick changes slide even when short
    static DRAG_SLOP = 10; // px of sideways travel before a touch counts as a drag
    static END_RESISTANCE = 0.3; // Loop off: how far the track follows a drag past the end

    connectedCallback() {
      this.track = this.querySelector('[data-slides]');
      this.slides = [...this.querySelectorAll('[data-slide]')];
      if (!this.track || this.slides.length < 2) return;

      this.tabs = [...this.querySelectorAll('[data-slide-to]')];
      this.steps = [...this.querySelectorAll('[data-step]')];
      this.nextUps = [...this.querySelectorAll('[data-next-up]')];
      this.prevUps = [...this.querySelectorAll('[data-prev-up]')];
      this.status = this.querySelector('[data-slide-status]');
      this.counters = [...this.querySelectorAll('[data-counter-text]')];
      this.index = Math.max(
        0,
        this.slides.findIndex((slide) => slide.classList.contains('is-active'))
      );
      this.pointer = null;
      this.busy = false; // a Slide change is still moving
      this.interacted = false; // the shopper has used the controls: no nudge
      this.controller = new AbortController();
      this.signal = this.controller.signal;
      const { signal } = this;

      this.slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === this.index);
        slide.inert = i !== this.index;
      });
      this.updateControls();

      this.addEventListener('click', (event) => this.onClick(event), { signal });
      this.addEventListener('keydown', (event) => this.onKeydown(event), { signal });

      this.track.addEventListener('pointerdown', (event) => this.onPointerDown(event), { signal });
      this.track.addEventListener('pointermove', (event) => this.onPointerMove(event), { signal });
      this.track.addEventListener('pointerup', (event) => this.onPointerUp(event), { signal });
      this.track.addEventListener('pointercancel', () => this.onPointerCancel(), { signal });
      // A drag never counts as a tap on a link in the slide
      this.track.addEventListener(
        'click',
        (event) => {
          if (!this.suppressClick) return;
          event.preventDefault();
          event.stopPropagation();
          this.suppressClick = false;
        },
        { signal, capture: true }
      );

      // Theme editor: show the slide being edited, without announcing it
      this.addEventListener(
        'shopify:block:select',
        (event) => {
          const i = this.slides.indexOf(event.target);
          if (i > -1) this.show(i, { announce: false });
        },
        { signal }
      );

      this.scheduleNudge();
    }

    disconnectedCallback() {
      this.controller?.abort();
      this.cancelNudge();
      clearTimeout(this.leaveTimer);
      clearTimeout(this.peekTimer);
    }

    // ---------- Settings and hooks ----------

    // Read when needed, so a change in the markup counts at once
    get slideMode() {
      return this.dataset.transition === 'slide';
    }

    get loops() {
      return this.dataset.loop !== 'false';
    }

    onChange() {}
    onInteract() {}

    // Every control, key and swipe comes through here, so the nudge stops
    // even when a component has its own onInteract
    interact() {
      this.interacted = true;
      this.cancelNudge();
      this.onInteract();
    }

    // ---------- Controls ----------

    onClick(event) {
      const tab = event.target.closest('[data-slide-to]');
      const step = event.target.closest('[data-step]');
      if (!tab && !step) return;
      this.interact();
      if (tab) this.show(Number(tab.dataset.slideTo));
      else this.move(Number(step.dataset.step));
    }

    // Arrow keys, Home and End on any control. On a tab, focus follows to the
    // new tab; on a previous / next button it stays put.
    onKeydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return; // Alt + Left is the browser's Back
      const control = event.target.closest('[data-slide-to], [data-step]');
      if (!control || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;

      event.preventDefault();
      this.interact();
      if (event.key === 'ArrowRight') this.move(1);
      else if (event.key === 'ArrowLeft') this.move(-1);
      else if (event.key === 'Home') this.show(0, { direction: 'prev' });
      else this.show(this.slides.length - 1, { direction: 'next' });
      if (this.tabs.includes(control)) this.tabFor(this.index)?.focus();
    }

    // ---------- Swipe and drag ----------
    // Touch in Slide mode: the track follows the finger. Mouse, and Fade
    // mode: a sideways swipe changes slide when the pointer lifts.

    onPointerDown(event) {
      if (event.button > 0) return;
      this.pointer = {
        id: event.pointerId,
        type: event.pointerType,
        x: event.clientX,
        y: event.clientY,
        lastX: event.clientX,
        lastT: event.timeStamp,
        velocity: 0,
        dragging: false,
      };
    }

    onPointerMove(event) {
      const p = this.pointer;
      if (!p || event.pointerId !== p.id) return;
      const dx = event.clientX - p.x;
      const dy = event.clientY - p.y;

      if (!p.dragging) {
        const canDrag = this.slideMode && p.type !== 'mouse' && !this.busy;
        if (!canDrag || Math.abs(dx) < IsshyNiceCarousel.DRAG_SLOP || Math.abs(dx) < Math.abs(dy)) return;
        p.dragging = true;
        this.interact();
        clearTimeout(this.peekTimer);
        this.classList.add('is-dragging');
        try {
          this.track.setPointerCapture(p.id);
        } catch (error) {}
      }

      p.velocity = (event.clientX - p.lastX) / Math.max(1, event.timeStamp - p.lastT);
      p.lastX = event.clientX;
      p.lastT = event.timeStamp;

      const open = this.canMove(dx < 0 ? 1 : -1);
      if (open) this.setPeek(dx < 0 ? 'next' : 'prev');
      else this.clearPeek();
      this.style.setProperty('--carousel-drag', `${open ? dx : dx * IsshyNiceCarousel.END_RESISTANCE}px`);
    }

    onPointerUp(event) {
      const p = this.pointer;
      if (!p || event.pointerId !== p.id) return;
      this.pointer = null;
      const dx = event.clientX - p.x;
      const dy = event.clientY - p.y;
      const by = dx < 0 ? 1 : -1;

      if (p.dragging) {
        // The click that may follow the lift is the end of the drag, not a tap
        this.suppressClick = true;
        setTimeout(() => (this.suppressClick = false), 300);
        const flick = Math.abs(p.velocity) > IsshyNiceCarousel.FLICK_SPEED && Math.sign(p.velocity) === Math.sign(dx);
        const far = Math.abs(dx) >= IsshyNiceCarousel.SWIPE_MIN;
        if ((far || flick) && this.canMove(by)) this.commitDrag(dx, by);
        else this.springBack();
        return;
      }

      // Mostly sideways and far enough, or it was a tap or a scroll
      if (Math.abs(dx) < IsshyNiceCarousel.SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return;
      this.interact();
      this.move(by);
    }

    // The browser took over (vertical scroll): put a drag back
    onPointerCancel() {
      if (this.pointer?.dragging) this.springBack();
      this.pointer = null;
    }

    // The slides carry on from where the finger let go (--carousel-from) while
    // the track returns to 0 in the same frame, with no transition
    commitDrag(dx, by) {
      this.style.setProperty('--carousel-drag', '0px');
      this.move(by, { from: dx });
      getComputedStyle(this.track).transform; // apply that frame before transitions come back
      this.classList.remove('is-dragging');
    }

    // Short of a change: the track glides back over --duration-base
    springBack() {
      this.classList.remove('is-dragging');
      this.style.setProperty('--carousel-drag', '0px');
      clearTimeout(this.peekTimer);
      this.peekTimer = setTimeout(() => this.clearPeek(), this.duration('--duration-base'));
    }

    // Peek: the neighbour waits just off the edge while the track is dragged
    setPeek(side) {
      const count = this.slides.length;
      const neighbour = (this.index + (side === 'next' ? 1 : -1) + count) % count;
      this.slides.forEach((slide, i) => {
        slide.classList.toggle('is-peek-next', side === 'next' && i === neighbour);
        slide.classList.toggle('is-peek-prev', side === 'prev' && i === neighbour);
      });
    }

    clearPeek() {
      this.slides.forEach((slide) => slide.classList.remove('is-peek-next', 'is-peek-prev'));
    }

    // ---------- The one-time nudge (data-nudge, Slide mode, touch screens) ----------

    get nudgeKey() {
      return `isshynice-${this.dataset.nudge}-nudged`; // sessionStorage: once per visit
    }

    scheduleNudge() {
      if (!this.dataset.nudge || !this.slideMode || window.Shopify?.designMode) return;
      if (!window.matchMedia('(pointer: coarse)').matches) return;
      try {
        if (sessionStorage.getItem(this.nudgeKey)) return;
      } catch (error) {}

      // Once the slider is half on screen, wait for its photo to settle
      this.nudgeObserver = new IntersectionObserver(
        (entries) => {
          if (!entries[0].isIntersecting) return;
          this.nudgeObserver.disconnect();
          this.nudgeTimer = setTimeout(() => this.nudge(), this.duration('--duration-hero'));
        },
        { threshold: 0.5 }
      );
      this.nudgeObserver.observe(this);
    }

    nudge() {
      if (this.interacted || this.busy || isshynicePrefersReducedMotion()) return;
      try {
        sessionStorage.setItem(this.nudgeKey, '1');
      } catch (error) {}
      this.setPeek('next');
      this.classList.add('is-nudging');
      this.nudgeTimer = setTimeout(() => this.endNudge(), this.duration('--duration-slow'));
    }

    endNudge() {
      this.classList.remove('is-nudging');
      this.clearPeek();
    }

    cancelNudge() {
      clearTimeout(this.nudgeTimer);
      this.nudgeObserver?.disconnect();
      if (this.classList.contains('is-nudging')) this.endNudge();
    }

    // ---------- Changing slide ----------

    // One step forwards (1) or backwards (-1). With Loop off, the ends stop it
    canMove(by) {
      return this.loops || Boolean(this.slides[this.index + by]);
    }

    move(by, options = {}) {
      if (!this.canMove(by)) return;
      this.show(this.index + by, { direction: by > 0 ? 'next' : 'prev', ...options });
    }

    show(index, { announce = true, direction, from = 0 } = {}) {
      const count = this.slides.length;
      const next = (index + count) % count;
      if (next === this.index) return;
      const previous = this.index;
      this.index = next;

      // Forwards or backwards: buttons, keys and swipes say which; a tab or
      // the editor goes by position
      this.dataset.direction = direction ?? (next > previous ? 'next' : 'prev');
      this.style.setProperty('--carousel-from', `${from}px`);

      // Read before the old slide goes inert, which can drop its focus
      const hadFocus = this.slides[previous].contains(document.activeElement);

      this.cancelNudge();
      this.clearPeek();
      this.slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === next);
        slide.classList.toggle('is-leaving', i === previous);
        slide.inert = i !== next;
      });

      // Once the outgoing slide has moved out, tidy it away
      this.busy = this.slideMode;
      clearTimeout(this.leaveTimer);
      this.leaveTimer = setTimeout(() => {
        this.slides[previous].classList.remove('is-leaving');
        this.busy = false;
      }, this.duration('--duration-slow'));

      this.updateControls();
      if (hadFocus) this.rescueFocus();
      // "Slide 2 of 3"
      if (announce && this.status) this.status.textContent = this.fill(this.dataset.status);
      this.onChange(next, previous);
    }

    // Current tab, counter, and previous / next at the ends (Loop off).
    // aria-disabled, not disabled: a disabled button would drop the focus of
    // a shopper who has just pressed it.
    updateControls() {
      this.tabs.forEach((tab) =>
        tab.setAttribute('aria-current', Number(tab.dataset.slideTo) === this.index ? 'true' : 'false')
      );
      this.counters.forEach((counter) => (counter.textContent = this.fill(this.dataset.counter)));
      const count = this.slides.length;
      const coming = (this.index + 1) % count;
      const before = (this.index - 1 + count) % count;
      this.nextUps.forEach((item) => (item.hidden = Number(item.dataset.nextUp) !== coming));
      this.prevUps.forEach((item) => (item.hidden = Number(item.dataset.prevUp) !== before));
      this.steps.forEach((step) => {
        if (this.canMove(Number(step.dataset.step))) step.removeAttribute('aria-disabled');
        else step.setAttribute('aria-disabled', 'true');
      });
    }

    // Focus was in the slide that just went away (after a swipe): put it on
    // the current tab, or the next button, rather than losing it to the page
    rescueFocus() {
      const next = this.steps.filter((step) => Number(step.dataset.step) > 0);
      [this.tabFor(this.index), ...next].find((control) => control?.offsetParent)?.focus();
    }

    // ---------- Helpers ----------

    tabFor(index) {
      return this.tabs.find((tab) => Number(tab.dataset.slideTo) === index);
    }

    // Puts the current slide's number in a text such as "Slide [index] of 3"
    fill(template = '') {
      return template.replace('[index]', () => String(this.index + 1));
    }

    // A duration token in ms ("900ms", or 0 under reduced motion)
    duration(name) {
      const value = getComputedStyle(this).getPropertyValue(name).trim();
      const number = parseFloat(value) || 0;
      return value.endsWith('ms') ? number : number * 1000;
    }
  }

  window.IsshyNiceCarousel = IsshyNiceCarousel;
  customElements.define('isshynice-carousel', IsshyNiceCarousel);
}
