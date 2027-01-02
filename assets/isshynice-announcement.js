/* Announcement bar with an offers drawer. Markup:
   sections/announcement-bar.liquid. Styles: isshynice-announcement.css.
   Opening, closing, the page lock and focus return come from IsshyNiceDialog
   (isshynice-dialog.js). This adds: the mouse wheel scrolling the row of offers
   sideways, the phone strip's height (--announcement-strip-h, keeps the
   end of the page clear of it), and the theme editor opening the drawer
   while the section or an offer is selected.
   Loaded by the section only when it has a drawer. */

if (!customElements.get('announcement-bar')) {
  class AnnouncementBar extends IsshyNiceDialog {
    connectedCallback() {
      super.connectedCallback();
      if (!this.dialog) return;
      const { signal } = this;

      // Not passive: the wheel handler has to stop the normal up and down scroll
      this.scroller = this.querySelector('.offers__scroller');
      this.scroller.addEventListener('wheel', (event) => this.onWheel(event), { passive: false, signal });

      // Keeps the end of the page clear of the strip on phones
      const strip = this.querySelector('[data-strip]');
      this.resizeObserver = new ResizeObserver(() => {
        document.documentElement.style.setProperty('--announcement-strip-h', `${strip.offsetHeight}px`);
      });
      this.resizeObserver.observe(strip);

      // Theme editor: open the drawer while the section or an offer is selected
      const section = this.closest('.shopify-section');
      section?.addEventListener('shopify:section:select', () => this.open(), { signal });
      section?.addEventListener('shopify:section:deselect', () => this.close(), { signal });
      section?.addEventListener(
        'shopify:block:select',
        (event) => {
          this.open();
          event.target.scrollIntoView({ block: 'nearest', inline: 'center' });
        },
        { signal }
      );
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      this.resizeObserver?.disconnect();
      clearTimeout(this.wheelTimer);
    }

    // Turns the mouse wheel sideways over the row of offers
    onWheel(event) {
      // Leave zooming (Ctrl + wheel) and sideways trackpad swipes to the browser
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      const max = this.scroller.scrollWidth - this.scroller.clientWidth;
      const from = this.wheelTarget ?? this.scroller.scrollLeft;
      // Some browsers report the wheel in lines instead of pixels
      const distance = event.deltaMode === 1 ? event.deltaY * 40 : event.deltaY;
      const to = Math.min(max, Math.max(0, from + distance));
      // Everything fits, or the row is at its end
      if (to === from) return;

      event.preventDefault();
      // Quick turns of the wheel add up instead of restarting
      this.wheelTarget = to;
      clearTimeout(this.wheelTimer);
      this.wheelTimer = setTimeout(() => (this.wheelTarget = null), 400);

      this.scroller.scrollTo({ left: to, behavior: isshynicePrefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }

  customElements.define('announcement-bar', AnnouncementBar);
}
