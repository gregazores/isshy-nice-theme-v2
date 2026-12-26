/* PMD hero slider: tabs, pager, arrow keys, swipe and drag, theme editor.
   Never autoplays (brand guide §11). All motion is CSS
   (section-hero-slider.css); this script moves classes (.is-active,
   .is-leaving, .is-peek-*, .is-dragging, .is-nudging), data-direction, two
   variables (--hero-drag, --hero-from), inert, aria-current and the texts.
   Loaded by sections/section-hero-slider.liquid when it has 2+ slides. */

if (!customElements.get('hero-slider')) {
  class HeroSlider extends HTMLElement {
    static SWIPE_MIN = 50; // px a swipe or drag must travel to change slide (mockup main.js)
    static FLICK_SPEED = 0.5; // px per ms: a quick flick changes slide even when short
    static DRAG_SLOP = 10; // px of sideways travel before a touch counts as a drag
    static NUDGE_KEY = 'pmd-hero-nudged'; // sessionStorage: the hint plays once per visit

    connectedCallback() {
      this.slides = [...this.querySelectorAll('[data-slide]')];
      this.tabs = [...this.querySelectorAll('[data-slide-to]')];
      this.track = this.querySelector('[data-slides]');
      this.status = this.querySelector('[data-slide-status]');
      this.counter = this.querySelector('[data-counter-text]');
      this.nextUp = this.querySelector('.hero__next-up');
      this.nextUpText = this.querySelector('[data-next-up-text]');
      this.isSlide = this.classList.contains('hero--slide');
      this.index = Math.max(
        0,
        this.slides.findIndex((slide) => slide.classList.contains('is-active'))
      );
      this.pointer = null;
      this.busy = false; // a Slide change is still moving
      this.interacted = false; // the shopper has used the controls: no nudge
      this.controller = new AbortController();
      const { signal } = this.controller;

      this.addEventListener('click', (event) => this.onClick(event), { signal });
      this.querySelector('.hero__nav')?.addEventListener('keydown', (event) => this.onKeydown(event), { signal });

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
      this.controller.abort();
      this.cancelNudge();
      clearTimeout(this.leaveTimer);
      clearTimeout(this.peekTimer);
    }

    // ---------- Controls ----------

    onClick(event) {
      const tab = event.target.closest('[data-slide-to]');
      const step = event.target.closest('[data-step]');
      if (tab) {
        this.interacted = true;
        this.show(Number(tab.dataset.slideTo));
      } else if (step) {
        const by = Number(step.dataset.step);
        this.interacted = true;
        this.show(this.index + by, { direction: by > 0 ? 'next' : 'prev' });
      }
    }

    // Arrow keys, Home and End on any control. On a tab, focus follows to the
    // new tab; on a pager button it stays put.
    onKeydown(event) {
      let target;
      let direction;
      if (event.key === 'ArrowRight') [target, direction] = [this.index + 1, 'next'];
      else if (event.key === 'ArrowLeft') [target, direction] = [this.index - 1, 'prev'];
      else if (event.key === 'Home') [target, direction] = [0, 'prev'];
      else if (event.key === 'End') [target, direction] = [this.slides.length - 1, 'next'];
      else return;

      event.preventDefault();
      this.interacted = true;
      this.show(target, { direction });
      if (this.tabs.includes(event.target)) this.tabs[this.index].focus();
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
        const canDrag = this.isSlide && p.type !== 'mouse' && !this.busy;
        if (!canDrag || Math.abs(dx) < HeroSlider.DRAG_SLOP || Math.abs(dx) < Math.abs(dy)) return;
        p.dragging = true;
        this.interacted = true;
        this.cancelNudge();
        this.classList.add('is-dragging');
        try {
          this.track.setPointerCapture(p.id);
        } catch (error) {}
      }

      p.velocity = (event.clientX - p.lastX) / Math.max(1, event.timeStamp - p.lastT);
      p.lastX = event.clientX;
      p.lastT = event.timeStamp;
      this.setPeek(dx < 0 ? 'next' : 'prev');
      this.style.setProperty('--hero-drag', `${dx}px`);
    }

    onPointerUp(event) {
      const p = this.pointer;
      if (!p || event.pointerId !== p.id) return;
      this.pointer = null;
      const dx = event.clientX - p.x;
      const dy = event.clientY - p.y;

      if (p.dragging) {
        // The click that may follow the lift is the end of the drag, not a tap
        this.suppressClick = true;
        setTimeout(() => (this.suppressClick = false), 300);
        const flick = Math.abs(p.velocity) > HeroSlider.FLICK_SPEED && Math.sign(p.velocity) === Math.sign(dx);
        if (Math.abs(dx) >= HeroSlider.SWIPE_MIN || flick) this.commitDrag(dx);
        else this.springBack();
        return;
      }

      // Mostly sideways and far enough, or it was a tap or a scroll
      if (Math.abs(dx) < HeroSlider.SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return;
      this.interacted = true;
      this.show(this.index + (dx < 0 ? 1 : -1), { direction: dx < 0 ? 'next' : 'prev' });
    }

    // The browser took over (vertical scroll): put a drag back
    onPointerCancel() {
      if (this.pointer?.dragging) this.springBack();
      this.pointer = null;
    }

    // The slides carry on from where the finger let go (--hero-from) while
    // the track returns to 0 in the same frame, with no transition
    commitDrag(dx) {
      this.style.setProperty('--hero-drag', '0px');
      this.show(this.index + (dx < 0 ? 1 : -1), { direction: dx < 0 ? 'next' : 'prev', from: dx });
      getComputedStyle(this.track).transform; // apply that frame before transitions come back
      this.classList.remove('is-dragging');
    }

    // Short of a change: the track glides back over --duration-base
    springBack() {
      this.classList.remove('is-dragging');
      this.style.setProperty('--hero-drag', '0px');
      clearTimeout(this.peekTimer);
      this.peekTimer = setTimeout(() => this.clearPeek(), this.duration('--duration-base'));
    }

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

    // ---------- The one-time nudge (Slide mode, touch screens) ----------

    scheduleNudge() {
      if (!this.isSlide || window.Shopify?.designMode || !window.matchMedia('(pointer: coarse)').matches) return;
      try {
        if (sessionStorage.getItem(HeroSlider.NUDGE_KEY)) return;
      } catch (error) {}

      // Once the hero is half on screen, wait for the photo to settle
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
      if (this.interacted || this.busy || this.reducedMotion()) return;
      try {
        sessionStorage.setItem(HeroSlider.NUDGE_KEY, '1');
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

    show(index, { announce = true, direction, from = 0 } = {}) {
      const count = this.slides.length;
      const next = (index + count) % count;
      if (next === this.index) return;
      const previous = this.index;
      this.index = next;
      this.cancelNudge();

      // Forwards or backwards: buttons, keys and swipes say which; a tab
      // or the editor goes by position
      this.dataset.direction = direction ?? (next > previous ? 'next' : 'prev');
      this.style.setProperty('--hero-from', `${from}px`);

      this.slides.forEach((slide, i) => {
        slide.classList.remove('is-peek-next', 'is-peek-prev');
        slide.classList.toggle('is-active', i === next);
        slide.classList.toggle('is-leaving', i === previous);
        slide.inert = i !== next;
      });

      // Once the outgoing slide has moved out, tidy it away
      this.busy = this.isSlide;
      clearTimeout(this.leaveTimer);
      this.leaveTimer = setTimeout(() => {
        this.slides[previous].classList.remove('is-leaving');
        this.busy = false;
      }, this.duration('--duration-slow'));

      this.tabs.forEach((tab, i) => tab.setAttribute('aria-current', i === next ? 'true' : 'false'));
      // Texts come from the locale via data attributes, with [index] / [label] to fill
      if (this.counter) {
        this.counter.textContent = this.dataset.counter.replace('[index]', () => String(next + 1));
      }
      if (this.nextUpText) {
        const label = this.tabs[(next + 1) % count].dataset.label;
        this.nextUpText.textContent = this.nextUp.dataset.template.replace('[label]', () => label);
      }

      // Focus was on a link in the slide that just went inert (after a swipe):
      // put it on the current tab, or on the pager's next button on phones,
      // rather than losing it to the page
      const focused = document.activeElement;
      const focusedSlide = focused && this.contains(focused) ? focused.closest('[data-slide]') : null;
      if (focusedSlide && focusedSlide !== this.slides[next]) {
        const tab = this.tabs[next];
        (tab.offsetParent ? tab : this.querySelector('.hero__step:not(.hero__step--prev)')).focus();
      }

      // "Slide 2 of 3"
      if (announce && this.status) {
        this.status.textContent = this.dataset.status.replace('[index]', () => String(next + 1));
      }
    }

    // ---------- Helpers ----------

    // A duration token in ms ("900ms", or 0 under reduced motion)
    duration(name) {
      const value = getComputedStyle(this).getPropertyValue(name).trim();
      const number = parseFloat(value) || 0;
      return value.endsWith('ms') ? number : number * 1000;
    }

    // The theme's helper (global.js): the OS setting or the footer switch
    reducedMotion() {
      if (typeof window.pmdPrefersReducedMotion === 'function') return window.pmdPrefersReducedMotion();
      return (
        document.documentElement.dataset.motion === 'reduce' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    }
  }

  customElements.define('hero-slider', HeroSlider);
}
