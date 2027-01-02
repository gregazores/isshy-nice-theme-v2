/* IsshyNice marquee: shared logic for a row that drifts by itself in an endless
   loop (press logos, customer photos). isshynice-marquee.css does the moving; this
   copies the row so the loop has no gap, and pauses it.

   Use without any script of your own:
     <isshynice-marquee class="isshynice-marquee isshynice-marquee--drift">
       {% render 'isshynice-marquee-toggle', label: heading %}
       <div class="isshynice-marquee__window">
         <div class="isshynice-marquee__track" data-marquee-track>
           <ul class="isshynice-marquee__group" role="list">…</ul>
         </div>
       </div>
     </isshynice-marquee>
   Always include the button: nothing may move for more than five seconds
   without one. Without this script, or with reduced motion, every item stands
   still on as many lines as it takes. Load with defer from the section that
   renders it. Loading it twice is safe. */

if (!customElements.get('isshynice-marquee')) {
  class IsshyNiceMarquee extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('[data-marquee-track]');
      this.group = this.track?.firstElementChild;
      if (!this.group) return;
      this.controller = new AbortController();
      const { signal } = this.controller;

      this.addEventListener(
        'click',
        (event) => {
          if (event.target.closest('[data-marquee-toggle]')) this.toggleAttribute('data-paused');
        },
        { signal }
      );

      // Theme editor: hold still at the item being edited
      this.addEventListener('shopify:block:select', (event) => this.showItem(event.target), { signal });
      this.addEventListener('shopify:block:deselect', () => this.removeAttribute('data-held'), { signal });

      // Moves only while it is on the screen, or nearly
      this.viewObserver = new IntersectionObserver(
        ([entry]) => {
          this.toggleAttribute('data-away', !entry.isIntersecting);
          if (entry.isIntersecting) this.loadImages();
        },
        { rootMargin: '200px 0px' }
      );
      this.viewObserver.observe(this);

      // The screen or the font changes, or reduced motion is switched off
      this.resizeObserver = new ResizeObserver(() => this.fill());
      this.resizeObserver.observe(this);
      this.resizeObserver.observe(this.group);
    }

    disconnectedCallback() {
      this.controller?.abort();
      this.viewObserver?.disconnect();
      this.resizeObserver?.disconnect();
    }

    // The track holds two equal halves and moves by one of them, so the end
    // looks exactly like the start. A half is the row repeated until it is as
    // wide as the window, or a few logos would leave a gap on a wide screen.
    fill() {
      if (getComputedStyle(this.group).flexWrap !== 'nowrap') return; // standing still
      const width = this.group.getBoundingClientRect().width;
      if (!width) return; // hidden
      const total = 2 * Math.ceil(this.track.parentElement.clientWidth / width);
      for (let count = this.track.children.length; count < total; count++) this.track.append(this.copy());
      this.toggleAttribute('data-ready', true);
    }

    // For the eye only: screen readers and Tab get each item once
    copy() {
      const copy = this.group.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      copy.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
      copy.querySelectorAll('[data-shopify-editor-block]').forEach((element) => {
        element.removeAttribute('data-shopify-editor-block');
      });
      return copy;
    }

    // Lazy images would only start to load as they drift in, and pop up late
    loadImages() {
      this.querySelectorAll('img[loading="lazy"]').forEach((image) => (image.loading = 'eager'));
    }

    showItem(item) {
      this.toggleAttribute('data-held', true);
      const [drift] = this.track.getAnimations();
      if (!drift) return;
      const start = item.getBoundingClientRect().left - this.track.getBoundingClientRect().left;
      const half = this.track.getBoundingClientRect().width / 2;
      drift.currentTime = (start / half) * drift.effect.getComputedTiming().duration;
    }
  }

  window.IsshyNiceMarquee = IsshyNiceMarquee;
  customElements.define('isshynice-marquee', IsshyNiceMarquee);
}
