/* <isshynice-tab-bar>: the links of sections/section-tab-bar.liquid. CSS makes it
   stick (isshynice-tab-bar.css); marking the part in view is <isshynice-toc>'s
   (isshynice-toc.js). This adds: hiding tabs that lead nowhere, keeping the marked
   tab in view, a smooth jump, and sliding along with the header.
   Load with defer, after isshynice-chip-slider.js and isshynice-toc.js. */

customElements.whenDefined('isshynice-toc').then(() => {
  if (customElements.get('isshynice-tab-bar')) return;

  class IsshyNiceTabBar extends window.IsshyNiceToc {
    connectedCallback() {
      this.row = this.querySelector('isshynice-chip-slider');
      super.connectedCallback();
      const { signal } = this.controller;
      if (!('showAll' in this.dataset)) this.hideDeadTabs();

      this.addEventListener('click', (event) => this.onClick(event), { signal });

      this.stickyHeader = document.querySelector('.section-header > sticky-header');
      this.header = this.stickyHeader?.parentElement;
      if (this.header) {
        this.headerHidden = this.header.classList.contains('is-hidden');
        this.headerObserver = new MutationObserver(() => this.followHeader());
        this.headerObserver.observe(this.header, { attributes: true, attributeFilter: ['class'] });
      }

      // Theme editor: sections come and go
      if (window.Shopify?.designMode) {
        ['shopify:section:load', 'shopify:section:unload'].forEach((name) =>
          document.addEventListener(name, () => requestAnimationFrame(() => this.isConnected && this.refresh()), { signal })
        );
      }
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      this.headerObserver?.disconnect();
    }

    hideDeadTabs() {
      this.querySelectorAll('li').forEach((item) => {
        item.hidden = !this.links.some((link) => item.contains(link));
      });
      this.hidden = !this.links.length;
    }

    // ---------- Marking (see isshynice-toc.js) ----------

    // At every width, not just beside a text
    isOn() {
      return true;
    }

    // Glides the marked tab to the middle of a row that scrolls
    showMarked(current) {
      if (current === this.marked) return;
      this.marked = current;
      const track = current && this.row?.track;
      if (!track || this.row.touching || track.scrollWidth <= track.clientWidth) return;
      const box = track.getBoundingClientRect();
      const tab = current.getBoundingClientRect();
      const to = track.scrollLeft + tab.left + tab.width / 2 - box.left - box.width / 2;
      this.row.glide(Math.min(Math.max(to, 0), track.scrollWidth - track.clientWidth));
    }

    // ---------- Jumping ----------

    // The browser does the jump, so the address, Back and the keyboard's place
    // on the page are right. Here only how: smoothly, and without leaving room
    // for a header that hides itself on the way down
    onClick(event) {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const target = this.headingOf(link);
      if (!target) return;
      const { style } = document.documentElement;
      const top = target.getBoundingClientRect().top;
      const down = top > this.getBoundingClientRect().bottom;
      // Near the top of the page the header stays (240px, in isshynice-header.js)
      const hides = top + window.scrollY - this.offsetHeight > 240;
      if (down && hides && this.stickyHeader?.dataset.stickyType === 'on-scroll-up') {
        style.scrollPaddingTop = `${this.offsetHeight}px`;
      }
      if (!isshynicePrefersReducedMotion()) style.scrollBehavior = 'smooth';

      clearTimeout(this.jumpTimer);
      const done = () => {
        clearTimeout(this.jumpTimer);
        document.removeEventListener('scrollend', done);
        style.scrollPaddingTop = '';
        style.scrollBehavior = '';
      };
      document.addEventListener('scrollend', done);
      this.jumpTimer = setTimeout(done, 1500); // already there, or no scrollend (older Safari)
    }

    // ---------- The header hides and comes back ----------

    // CSS puts the bar in its new place at once; this plays the way there with
    // the header's own time and ease (shorter when it turns around halfway)
    followHeader() {
      const hidden = this.header.classList.contains('is-hidden');
      if (hidden === this.headerHidden) return;
      this.headerHidden = hidden;
      const move = this.header.getAnimations().find(({ transitionProperty }) => transitionProperty === 'transform');
      if (!move || isshynicePrefersReducedMotion()) {
        this.slide?.cancel();
        return;
      }

      // Where it would be without sticking: right under the section before it
      const wrapper = this.closest('.shopify-section') ?? this;
      const before = wrapper.previousElementSibling;
      const natural = before ? before.getBoundingClientRect().bottom : wrapper.parentElement.getBoundingClientRect().top;
      const height = this.header.offsetHeight;
      const from = Math.max(natural, hidden ? height : 0);
      const to = Math.max(natural, hidden ? 0 : height);
      const now = new DOMMatrix(getComputedStyle(this).transform).m42; // still on its way
      if (Math.abs(from - to + now) < 1) return;
      this.slide?.cancel();
      const { duration, easing } = move.effect.getTiming();
      this.slide = this.animate([{ transform: `translateY(${from - to + now}px)` }, { transform: 'none' }], { duration, easing });
    }
  }

  customElements.define('isshynice-tab-bar', IsshyNiceTabBar);
});
