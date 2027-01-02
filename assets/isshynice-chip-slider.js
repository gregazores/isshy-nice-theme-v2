/* IsshyNice chip slider: a row of chips (isshynice-chips.css) with arrows, for topics,
   filters or any pills of different widths. It is the card slider with its
   own way of measuring: the card slider counts cards of one width, this one
   moves to the first chip that is cut off. Gliding, arrow keys, resizing and
   the arrows' off state come from isshynice-card-slider.js.
   Swiping and Tab work by themselves; a mouse can drag the row too, as below
   750px there are no arrows. It never moves on its own.

     <isshynice-chip-slider class="isshynice-card-slider isshynice-chip-slider">
       <ul class="isshynice-chips" data-cards role="list">…</ul>
       {% render 'isshynice-card-slider-controls', … %}
     </isshynice-chip-slider>

   Starts with the chosen chip (aria-current="true") in view. Load with defer,
   after isshynice-card-slider.js. Styles: isshynice-card-slider.css (arrows), isshynice-chips.css
   and isshynice-chip-slider.css. Loading it twice is safe. */

customElements.whenDefined('isshynice-card-slider').then(() => {
  if (customElements.get('isshynice-chip-slider')) return;

  class IsshyNiceChipSlider extends window.IsshyNiceCardSlider {
    static DRAG_SLOP = 5; // px of mouse travel before a press counts as a drag
    static RECENT_MS = 100; // the glide's speed comes from the last moments of the drag

    connectedCallback() {
      super.connectedCallback();
      this.listenForDrag();
      // Tab to a chip under a faded edge: bring it out. Not for a mouse press,
      // or the chip would slide away from under the pointer
      this.track?.addEventListener(
        'focusin',
        (event) => event.target.matches(':focus-visible') && this.reveal(event.target),
        { signal: this.controller?.signal }
      );
      const chosen = this.track?.querySelector('[aria-current="true"]');
      if (chosen) this.reveal(chosen);
    }

    // ---------- Dragging with a mouse ----------
    // Touch is left to the browser, which scrolls the row itself

    listenForDrag() {
      if (!this.track || !this.controller) return;
      const { signal } = this.controller;
      const on = (name, handler, options) => this.track.addEventListener(name, handler, { signal, ...options });
      on('pointerdown', (event) => this.onPointerDown(event));
      on('pointermove', (event) => this.onPointerMove(event));
      ['pointerup', 'pointercancel'].forEach((name) => on(name, (event) => this.onPointerEnd(event)));
      // The browser would drag the link itself
      on('dragstart', (event) => event.preventDefault());
      // Letting go after a drag is not a click on a chip
      on(
        'click',
        (event) => {
          if (!this.suppressClick) return;
          event.preventDefault();
          event.stopPropagation();
          this.suppressClick = false;
        },
        { capture: true }
      );
    }

    onPointerDown(event) {
      this.suppressClick = false;
      if (event.pointerType !== 'mouse' || event.button > 0) return;
      this.drag = { id: event.pointerId, x: event.clientX, path: [] };
    }

    onPointerMove(event) {
      const { drag, track } = this;
      if (!drag || event.pointerId !== drag.id) return;
      if (!event.buttons) {
        this.onPointerEnd(event); // let go outside the row
        return;
      }
      if (!drag.moving) {
        if (Math.abs(event.clientX - drag.x) < IsshyNiceChipSlider.DRAG_SLOP || this.measure()?.fits !== false) return;
        this.stopGlide();
        drag.moving = true;
        drag.x = event.clientX; // from here, so the row doesn't jump
        drag.from = track.scrollLeft;
        this.touching = true; // held: the row waits before it settles
        this.toggleAttribute('data-dragging', true);
        track.setPointerCapture(drag.id);
      }
      drag.path.push({ x: event.clientX, time: event.timeStamp });
      track.scrollLeft = drag.from - (event.clientX - drag.x);
    }

    onPointerEnd(event) {
      const { drag } = this;
      if (!drag || event.pointerId !== drag.id) return;
      this.drag = null;
      if (!drag.moving) return;
      this.touching = false;
      this.toggleAttribute('data-dragging', false);
      this.suppressClick = true;
      setTimeout(() => (this.suppressClick = false), 0); // the click comes before this

      // Glides on at the speed it was let go, by one row at most: --ease-out
      // starts three times as fast as its average. Held still first, or under
      // reduced motion (the time is 0), it stays where it is
      const recent = drag.path.filter(({ time }) => event.timeStamp - time < IsshyNiceChipSlider.RECENT_MS);
      const travel = recent.length > 1 ? recent[0].x - recent.at(-1).x : 0;
      const speed = travel ? travel / Math.max(1, event.timeStamp - recent[0].time) : 0;
      const row = this.track.clientWidth;
      const distance = Math.min(Math.max((speed * this.duration('--duration-slow')) / 3, -row), row);
      const { position, end } = this.measure() ?? { position: 0, end: 0 };
      const target = Math.min(Math.max(position + distance, 0), end);
      if (Math.abs(target - position) > 1) this.glide(target);
      else this.waitForStop();
    }

    // ---------- Measuring and moving ----------

    // In px instead of cards: a "card" one pixel wide
    measure() {
      const { track } = this;
      if (!track.clientWidth) return null; // hidden
      const end = Math.max(0, track.scrollWidth - track.clientWidth);
      return { cards: [...track.children], pitch: 1, hidden: 0, fits: end <= 2, position: track.scrollLeft, end };
    }

    // Each chip's place in the row, and the part in view that is free of the
    // faded edges (scroll-padding)
    chips() {
      const { track } = this;
      const inset = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
      const from = track.getBoundingClientRect().left - track.scrollLeft;
      const places = [...track.children].map((chip) => {
        const { left, right } = chip.getBoundingClientRect();
        return { chip, left: left - from, right: right - from };
      });
      return { places, inset, room: track.clientWidth - inset * 2 };
    }

    // Forwards: the first chip cut off on the right becomes the first in view.
    // Backwards: the last one cut off on the left becomes the last in view.
    move(by) {
      const m = this.measure();
      if (!m) return;
      const { places, inset, room } = this.chips();
      const start = this.goal ?? m.position; // quick clicks add up
      this.stopGlide();

      let target;
      if (by > 0) {
        const next = places.find(({ right }) => right > start + inset + room + 1);
        target = next ? next.left - inset : m.end;
        if (target <= start + 1) target = start + room; // a chip wider than the row
      } else {
        const before = places.filter(({ left }) => left < start + inset - 1).pop();
        target = before ? before.right - inset - room : 0;
        if (target >= start - 1) target = start - room;
      }

      target = Math.min(Math.max(target, 0), m.end);
      if (Math.abs(target - m.position) < 1) return;
      this.goal = target;
      this.glide(target);
    }

    // The chosen chip, or the one being edited in the theme editor
    reveal(element) {
      const { places, inset, room } = this.chips();
      const place = places.find(({ chip }) => chip.contains(element));
      if (!place) return;
      const { track } = this;
      if (place.right > track.scrollLeft + inset + room) track.scrollLeft = place.right - inset - room;
      if (place.left < track.scrollLeft + inset) track.scrollLeft = place.left - inset;
    }

    update(m) {
      super.update(m);
      this.track.removeAttribute('tabindex'); // the chips are links: no extra Tab stop
      // CSS fades the side that has more
      this.toggleAttribute('data-more-before', m.position > 2);
      this.toggleAttribute('data-more-after', m.end - m.position > 2);
    }
  }

  window.IsshyNiceChipSlider = IsshyNiceChipSlider;
  customElements.define('isshynice-chip-slider', IsshyNiceChipSlider);
});
