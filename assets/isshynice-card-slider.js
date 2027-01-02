/* IsshyNice card slider: shared logic for rows of cards that scroll sideways
   (products, collections, articles). One slide at a time is isshynice-carousel.
   The browser does the scrolling and snapping, so swiping, trackpads and Tab
   work by themselves. This adds arrows that glide a chosen number of cards,
   Loop, arrow keys and the "1–4 of 8" status. It never moves on its own.

   Use without any script of your own:
     <isshynice-card-slider class="isshynice-card-slider" data-move="row" data-loop="false"
       data-status="[first]–[last] of [count]" data-status-loop="[first] of [count]">
       <p aria-live="polite" data-card-status></p>          optional
       <button type="button" data-step="-1">…</button>      previous
       <button type="button" data-step="1">…</button>       next
       <ul class="isshynice-card-slider__track" data-cards role="list" tabindex="0" aria-label="…">
         <li>…</li>                                         one card each
       </ul>
     </isshynice-card-slider>
   data-move: row (default: as many as fit) or a number of cards. Never more
   than the cards fully in view, so none is skipped on a phone.
   data-loop: true or false (default). Loop moves the real cards that are out
   of view from one end to the other; nothing is copied, so forms, IDs and
   screen readers see each product once. A card that has moved doesn't play
   its reveal (snippets/isshynice-reveal.liquid) again.
   Cards must all have the same width. Load with defer from the section that
   renders it. Loading it twice is safe. */

if (!customElements.get('isshynice-card-slider')) {
  class IsshyNiceCardSlider extends HTMLElement {
    static SETTLE_MS = 150; // no scrolling for this long = the row has stopped

    connectedCallback() {
      this.track = this.querySelector('[data-cards]');
      if (!this.track) return;
      if (this.track.children.length < 2) {
        // One card: nothing to scroll, so no arrows and no Tab stop (as in update)
        this.setAttribute('data-fits', '');
        this.track.tabIndex = -1;
        return;
      }
      this.steps = [...this.querySelectorAll('[data-step]')];
      this.status = this.querySelector('[data-card-status]');
      // The order the section printed, for the status while looping
      this.order ??= [...this.track.children];
      this.goal = null; // card the arrows are gliding to
      this.frame = null; // the glide's next animation frame
      this.touching = false;
      this.controller = new AbortController();
      const { signal } = this.controller;

      this.addEventListener('click', (event) => this.onClick(event), { signal });
      this.addEventListener('keydown', (event) => this.onKeydown(event), { signal });
      // Tab goes from the arrows into the row: start it at the first card in view
      this.steps.forEach((step) => step.addEventListener('focus', () => this.waitForStop(), { signal }));

      const passive = { signal, passive: true };
      this.track.addEventListener('scroll', () => this.waitForStop(), passive);
      this.track.addEventListener(
        'touchstart',
        () => {
          this.touching = true;
          this.stopGlide();
        },
        passive
      );
      // The shopper takes over: a trackpad, or Tab to a link in a card
      ['wheel', 'focusin'].forEach((name) => this.track.addEventListener(name, () => this.stopGlide(), passive));
      ['touchend', 'touchcancel'].forEach((name) =>
        this.track.addEventListener(
          name,
          () => {
            this.touching = false;
            this.waitForStop();
          },
          passive
        )
      );

      // Shopify counts a product as viewed when its card comes into view, and
      // starts over when Loop moves the card. Once counted, don't count again.
      this.track.addEventListener(
        'shopify:product:view',
        (event) => event.target.setAttribute('view-event-trigger', 'manual'),
        { signal }
      );

      // Theme editor: bring the card being edited into view
      this.addEventListener('shopify:block:select', (event) => this.reveal(event.target), { signal });

      this.resizeObserver = new ResizeObserver(() => this.onStop());
      this.resizeObserver.observe(this.track);
    }

    disconnectedCallback() {
      this.controller?.abort();
      this.resizeObserver?.disconnect();
      clearTimeout(this.stopTimer);
      if (this.track) this.stopGlide();
    }

    // ---------- Measuring ----------

    // Read when needed: the number of cards in view changes with the screen
    measure() {
      const { track } = this;
      const cards = [...track.children];
      const [a, b] = cards.map((card) => card.getBoundingClientRect());
      const pitch = b.left - a.left; // one card and its gap
      if (!(pitch > 0)) return null; // hidden, e.g. in a closed tab
      const style = getComputedStyle(track);
      const left = parseFloat(style.paddingLeft) || 0;
      const right = parseFloat(style.paddingRight) || 0;
      const room = track.clientWidth - left - right;
      const count = cards.length;
      // Fully in view. The last card needs no gap after it
      const visible = Math.min(count, Math.max(1, Math.floor((room + pitch - a.width + 1) / pitch)));
      // In view at all, with the part of a card at the edge
      const span = (track.clientWidth - left - 1) / pitch;
      const end = Math.max(0, track.scrollWidth - track.clientWidth);
      const fits = end <= 2; // nothing to scroll: few cards, or a grid
      return {
        cards,
        count,
        pitch,
        visible,
        span,
        fits,
        hidden: fits ? 0 : count - Math.min(count, Math.ceil(span)),
        position: track.scrollLeft / pitch, // 2 = the third card is first in view
        end: end / pitch,
      };
    }

    loops(m) {
      return this.dataset.loop === 'true' && m.hidden > 0;
    }

    // How many cards the arrows move
    amount(m) {
      const cards = parseInt(this.dataset.move, 10);
      return cards > 0 ? Math.min(cards, m.visible) : m.visible;
    }

    // ---------- Controls ----------

    onClick(event) {
      const step = event.target.closest('[data-step]');
      if (step) this.move(Number(step.dataset.step));
    }

    // On the arrows, or on the row itself; not inside a card
    onKeydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return; // Alt + Left is the browser's Back
      if (event.target !== this.track && !event.target.closest('[data-step]')) return;
      const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!by) return;
      event.preventDefault();
      this.move(by);
    }

    // Forwards (1) or backwards (-1)
    move(by) {
      const m = this.measure();
      if (!m) return;
      let amount = this.amount(m);
      // From where the arrows are already heading, so quick clicks add up
      const { goal } = this;
      this.stopGlide();
      let from = goal ?? (by > 0 ? Math.floor(m.position + 0.02) : Math.ceil(m.position - 0.02));

      if (this.loops(m)) {
        // Bring over the cards this move will show, from the far end
        const last = m.hidden; // the furthest card that can be first in view
        const short = by > 0 ? from + amount - last : amount - from;
        const moved = this.shift(by * Math.max(0, short), m);
        from -= moved;
        amount = Math.min(amount, by > 0 ? last - from : from);
      }

      const target = Math.min(Math.max(from + by * amount, 0), m.end);
      if (Math.abs(target - this.track.scrollLeft / m.pitch) * m.pitch < 1) return; // already there
      this.goal = target;
      this.glide(target * m.pitch);
    }

    // Our own glide, not scrollTo({ behavior: 'smooth' }): same time and ease
    // in every browser (--duration-slow and --ease-out, as the banner), and
    // Loop can move cards half-way through without losing a step. Under
    // reduced motion the token is 0, so it lands at once.
    glide(to) {
      this.stopGlide();
      const { track } = this;
      const from = track.scrollLeft;
      const time = this.duration('--duration-slow');
      track.style.scrollSnapType = 'none'; // snapping would fight the glide
      if (!time) {
        track.scrollLeft = to;
        this.waitForStop();
        return;
      }
      let start; // the first frame's own time: a click can be a little later
      const step = (now) => {
        start ??= now;
        const progress = Math.min(1, (now - start) / time);
        track.scrollLeft = from + (to - from) * (1 - (1 - progress) ** 3); // = --ease-out
        this.frame = progress < 1 ? requestAnimationFrame(step) : null;
        if (!this.frame) this.waitForStop();
      };
      this.frame = requestAnimationFrame(step);
    }

    stopGlide() {
      if (!this.frame) return;
      cancelAnimationFrame(this.frame);
      this.frame = null;
      this.goal = null;
      this.waitForStop();
    }

    // A duration token in ms ("900ms", or 0 under reduced motion)
    duration(name) {
      const value = getComputedStyle(this).getPropertyValue(name).trim();
      const number = parseFloat(value) || 0;
      return value.endsWith('ms') ? number : number * 1000;
    }

    reveal(element) {
      const m = this.measure();
      const index = m ? m.cards.findIndex((card) => card.contains(element)) : -1;
      if (index > -1) this.track.scrollLeft = index * m.pitch;
    }

    // ---------- When the row stops ----------

    waitForStop() {
      clearTimeout(this.stopTimer);
      this.stopTimer = setTimeout(() => this.onStop(), IsshyNiceCardSlider.SETTLE_MS);
    }

    onStop() {
      if (this.touching || this.frame) return; // held by a finger, or gliding
      let m = this.measure();
      if (!m) return;
      this.goal = null;

      if (this.loops(m)) {
        this.spread(m);
        m = this.measure();
      } else if (m.fits && m.cards[0] !== this.order[0] && !this.track.contains(document.activeElement)) {
        // Turned from a looping row into a grid: back to the first card first
        this.track.append(...this.order);
        this.keepShown(this.order);
        m = this.measure();
      }
      // Stopped part-way through a card (a glide cut short, or Loop's very
      // end): finish the step. The end of a row without Loop is a fine place.
      const nearest = Math.round(m.position);
      const atEnd = (m.end - m.position) * m.pitch <= 2;
      if (Math.abs(nearest - m.position) * m.pitch > 2 && !atEnd) {
        this.glide(nearest * m.pitch);
        return;
      }
      this.track.style.scrollSnapType = '';
      this.update(m);
    }

    // Loop: share the cards out of view between both sides, ready for a swipe
    // either way. For a keyboard shopper the first card in view comes first,
    // so Tab starts there; while focus is in a card nothing moves, or Tab
    // would never reach the end of the row.
    spread(m) {
      const focused = document.activeElement;
      if (focused !== this.track && this.track.contains(focused)) return;
      const before = this.querySelector(':focus-visible') ? 0 : Math.floor(m.hidden / 2);
      this.shift(Math.round(m.position) - before, m);
    }

    // Moves cards that are out of view: by > 0 from the start to the end,
    // by < 0 from the end to the start. The row looks the same before and
    // after. Returns how many moved.
    shift(by, m) {
      const free = by > 0 ? Math.floor(m.position + 0.02) : m.count - Math.ceil(m.position + m.span - 0.02);
      const count = Math.min(Math.abs(by), Math.max(0, free));
      if (!count) return 0;
      const inView = m.cards[Math.floor(m.position + 0.02)];
      const left = inView.getBoundingClientRect().left;
      this.track.style.scrollSnapType = 'none'; // or the browser snaps in between
      const moving = by > 0 ? m.cards.slice(0, count) : m.cards.slice(-count);
      if (by > 0) this.track.append(...moving);
      else this.track.prepend(...moving);
      this.keepShown(moving);
      this.track.scrollLeft += inView.getBoundingClientRect().left - left;
      return by > 0 ? count : -count;
    }

    // The browser restarts the animation of a card that moves, so a revealed
    // card would fade in again. Not while the row still waits to be revealed.
    keepShown(cards) {
      if (this.track.classList.contains('scroll-trigger--offscreen')) return;
      cards.forEach((card) => (card.style.animation = 'none'));
    }

    // Arrows and status. aria-disabled, not disabled: a disabled button would
    // drop the focus of a shopper who has just pressed it.
    update(m) {
      const loops = this.loops(m);
      const atStart = m.position * m.pitch <= 2;
      const atEnd = (m.end - m.position) * m.pitch <= 2;
      this.toggleAttribute('data-fits', m.fits); // CSS hides the controls
      this.track.tabIndex = m.fits ? -1 : 0; // no Tab stop on a row that can't scroll
      this.steps.forEach((step) => {
        const stopped = !loops && (Number(step.dataset.step) > 0 ? atEnd : atStart);
        if (stopped) step.setAttribute('aria-disabled', 'true');
        else step.removeAttribute('aria-disabled');
      });

      if (!this.status) return;
      let first = Math.round(m.position) + 1;
      if (loops) first = this.order.indexOf(m.cards[first - 1]) + 1;
      else if (atEnd) first = m.count - m.visible + 1;
      const short = loops || m.visible === 1; // "2 of 8", not "2–2 of 8"
      const template = (short && this.dataset.statusLoop) || this.dataset.status || '';
      const text = template
        .replace('[first]', () => String(first))
        .replace('[last]', () => String(Math.min(m.count, first + m.visible - 1)))
        .replace('[count]', () => String(m.count));
      if (this.status.textContent !== text) this.status.textContent = text; // announced only when it changes
    }
  }

  window.IsshyNiceCardSlider = IsshyNiceCardSlider;
  customElements.define('isshynice-card-slider', IsshyNiceCardSlider);
}
