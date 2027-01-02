/* IsshyNice compare: moves the handle between two photos. Markup:
   snippets/isshynice-compare.liquid. Mouse: drag or click. Touch: drag sideways or
   tap; a finger moving up or down scrolls the page and moves nothing.
   Keyboard: the browser's own slider, 5% a step (Home and End too). Load with
   defer from the section that renders it; loading it twice is safe. */

if (!customElements.get('isshynice-compare')) {
  customElements.define(
    'isshynice-compare',
    class IsshyNiceCompare extends HTMLElement {
      static SLOP = 6; // px a finger may wobble and still be tapping

      connectedCallback() {
        this.box = this.querySelector('.isshynice-compare__box');
        this.range = this.querySelector('.isshynice-compare__range');
        if (!this.box || !this.range) return;
        this.controller = new AbortController();
        const { signal } = this.controller;

        this.range.addEventListener('input', () => this.set(Number(this.range.value)), { signal });
        this.box.addEventListener('pointerdown', (event) => this.onDown(event), { signal });
        this.box.addEventListener('pointermove', (event) => this.onMove(event), { signal });
        this.box.addEventListener('pointerup', (event) => this.onUp(event), { signal });
        // The browser took the finger over, to scroll the page
        this.box.addEventListener('pointercancel', () => this.release(), { signal });
        this.set(Number(this.range.value));
      }

      disconnectedCallback() {
        this.controller?.abort();
      }

      onDown(event) {
        if (!event.isPrimary || event.button !== 0) return;
        this.pointer = event.pointerId;
        this.startX = event.clientX;
        this.moving = event.pointerType === 'mouse';
        this.box.setPointerCapture(event.pointerId);
        if (!this.moving) return; // a finger may be about to scroll: wait
        event.preventDefault(); // no text selection or photo dragging
        this.range.focus({ preventScroll: true });
        this.follow(event);
      }

      onMove(event) {
        if (event.pointerId !== this.pointer) return;
        if (!this.moving && Math.abs(event.clientX - this.startX) < this.constructor.SLOP) return;
        this.moving = true;
        this.follow(event);
      }

      onUp(event) {
        if (event.pointerId !== this.pointer) return;
        this.follow(event); // a tap moves the handle there
        this.release();
      }

      release() {
        this.pointer = null;
        this.moving = false;
      }

      follow(event) {
        const { left, width } = this.box.getBoundingClientRect();
        this.set(Math.min(100, Math.max(0, ((event.clientX - left) / width) * 100)));
      }

      set(position) {
        const first = Math.round(position);
        this.style.setProperty('--position', position.toFixed(2));
        this.range.value = position; // the browser rounds it to a step
        this.range.setAttribute(
          'aria-valuetext',
          this.dataset.valueText.replace('[first]', () => first).replace('[second]', () => 100 - first)
        );
      }
    }
  );
}
