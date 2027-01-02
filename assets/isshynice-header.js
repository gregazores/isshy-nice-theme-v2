/* IsshyNice header: the sticky bar and the desktop mega menus. Shared by
   sections/header.liquid and sections/header-v2.liquid, which load it with
   defer; it runs once, however many headers load it.

   <sticky-header data-sticky-type="on-scroll-up | always">  the bar. The name is
     Dawn's: the product gallery and the bulk order list look for it.
   <isshynice-mega-nav>  the menu. Each item holds a button with aria-controls and
     the panel it names; an open panel gets .is-open.
   Styles: assets/isshynice-header.css. */

if (!customElements.get('sticky-header')) {
  class StickyHeader extends HTMLElement {
    connectedCallback() {
      this.header = this.closest('.section-header');
      this.hidesOnScroll = this.dataset.stickyType === 'on-scroll-up';
      this.lastY = Math.max(0, window.scrollY);
      this.controller = new AbortController();
      const { signal } = this.controller;

      // Dawn's account pop-up reads --header-height
      this.resizeObserver = new ResizeObserver(() => {
        document.documentElement.style.setProperty('--header-height', `${this.header.offsetHeight}px`);
      });
      this.resizeObserver.observe(this.header);

      window.addEventListener('scroll', () => this.requestUpdate(), { passive: true, signal });
      // Sent by the product gallery before it scrolls the page itself
      this.addEventListener('preventHeaderReveal', () => this.pauseReveal(), { signal });

      this.header.classList.toggle('is-scrolled', this.lastY > 8);
    }

    disconnectedCallback() {
      this.controller.abort();
      this.resizeObserver.disconnect();
      clearTimeout(this.revealTimer);
    }

    // At most one update per frame
    requestUpdate() {
      if (this.ticking) return;
      this.ticking = true;
      requestAnimationFrame(() => {
        this.ticking = false;
        this.update();
      });
    }

    update() {
      const y = Math.max(0, window.scrollY);
      this.header.classList.toggle('is-scrolled', y > 8);
      if (!this.hidesOnScroll) return;

      if (this.revealPaused) this.pauseReveal();

      // Small moves add up until they pass 4px, so slow scrolling counts too
      const distance = y - this.lastY;
      if (y > 8 && Math.abs(distance) < 4) return;
      this.lastY = y;

      if (y <= 8) this.reveal();
      else if (distance > 0 && y > 240 && !this.isBusy()) this.hide();
      else if (distance < 0 && !this.revealPaused) this.reveal();
    }

    // An open menu, drawer or search keeps the bar in place.
    // preventHide is set by the mega menus, menu-open by global.js.
    isBusy() {
      return (
        this.preventHide ||
        this.header.classList.contains('menu-open') ||
        Boolean(this.querySelector('dialog[open]'))
      );
    }

    pauseReveal() {
      this.revealPaused = true;
      clearTimeout(this.revealTimer);
      this.revealTimer = setTimeout(() => (this.revealPaused = false), 100);
    }

    hide() {
      this.header.classList.add('is-hidden');
    }

    reveal() {
      this.header.classList.remove('is-hidden');
    }
  }

  customElements.define('sticky-header', StickyHeader);

  // The account `open` event is composed but does not bubble, so listen during capture.
  // Anchor the dialog to the bottom of the account button itself. The header group can be
  // much taller than the button's row (for example, a top-left logo pushes the menu to a
  // second row), so anchoring to the section bottom drops the dialog too low.
  document.addEventListener(
    'open',
    (event) => {
      if (!(event.target instanceof HTMLElement) || !event.target.matches('shopify-account')) return;

      const bottom = Math.max(0, Math.round(event.target.getBoundingClientRect().bottom));
      event.target.style.setProperty('--account-dialog-top', `${bottom}px`);
    },
    true
  );
}

if (!customElements.get('isshynice-mega-nav')) {
  // Mega menus: open on hover after 200ms (--duration-fast), on click, or with
  // the down arrow; close on Escape, a click elsewhere, or when focus leaves.
  // One panel at a time. While one is open, the sticky bar stays in place.
  class IsshyNiceMegaNav extends HTMLElement {
    static OPEN_DELAY = 200;
    static CLOSE_DELAY = 150;

    connectedCallback() {
      this.controller = new AbortController();
      const { signal } = this.controller;
      this.stickyHeader = this.closest('sticky-header');
      this.triggers = [...this.querySelectorAll('button[aria-controls]')];

      this.triggers.forEach((trigger) => {
        const item = trigger.parentElement;
        const panel = this.panelOf(trigger);

        trigger.addEventListener('click', () => this.onClick(trigger), { signal });

        trigger.addEventListener(
          'keydown',
          (event) => {
            if (event.key !== 'ArrowDown') return;
            event.preventDefault();
            this.setOpen(trigger, true);
            panel.querySelector('a')?.focus();
          },
          { signal }
        );

        // Mouse only: touch and pen use the click
        item.addEventListener(
          'pointerenter',
          (event) => {
            if (event.pointerType !== 'mouse') return;
            this.schedule(() => this.setOpen(trigger, true, 'hover'), IsshyNiceMegaNav.OPEN_DELAY);
          },
          { signal }
        );

        item.addEventListener(
          'pointerleave',
          (event) => {
            if (event.pointerType !== 'mouse') return;
            this.schedule(() => {
              if (this.openedBy === 'hover' && !item.contains(document.activeElement)) this.setOpen(trigger, false);
            }, IsshyNiceMegaNav.CLOSE_DELAY);
          },
          { signal }
        );

        item.addEventListener(
          'focusout',
          (event) => {
            // No relatedTarget = a click on empty panel space or outside the
            // page; the outside-click listener below handles the latter
            if (event.relatedTarget && !item.contains(event.relatedTarget)) this.setOpen(trigger, false);
          },
          { signal }
        );

        // Theme editor: selecting a "Mega menu" block opens its panel
        item.addEventListener('shopify:block:select', () => this.setOpen(trigger, true), { signal });
        item.addEventListener('shopify:block:deselect', () => this.setOpen(trigger, false), { signal });
      });

      document.addEventListener(
        'keydown',
        (event) => {
          const open = this.openTrigger();
          if (event.key !== 'Escape' || !open) return;
          this.setOpen(open, false);
          open.focus();
        },
        { signal }
      );

      document.addEventListener(
        'click',
        (event) => {
          if (!this.contains(event.target)) this.closeAll();
        },
        { signal }
      );
    }

    disconnectedCallback() {
      this.controller.abort();
      clearTimeout(this.timer);
    }

    panelOf(trigger) {
      return document.getElementById(trigger.getAttribute('aria-controls'));
    }

    openTrigger() {
      return this.triggers.find((trigger) => trigger.getAttribute('aria-expanded') === 'true');
    }

    // One timer for hover open and close, so moving between items never
    // leaves two panels fighting
    schedule(callback, delay) {
      clearTimeout(this.timer);
      this.timer = setTimeout(callback, delay);
    }

    // A click on a panel that hover just opened keeps it open
    onClick(trigger) {
      clearTimeout(this.timer);
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      if (isOpen && this.openedBy === 'hover') {
        this.openedBy = 'click';
        return;
      }
      this.setOpen(trigger, !isOpen, 'click');
    }

    setOpen(trigger, open, openedBy = 'click') {
      if (open) {
        this.triggers.forEach((other) => other !== trigger && this.setOpen(other, false));
        if (trigger.getAttribute('aria-expanded') !== 'true') this.openedBy = openedBy;
      }
      trigger.setAttribute('aria-expanded', String(open));
      this.panelOf(trigger).classList.toggle('is-open', open);
      if (this.stickyHeader) this.stickyHeader.preventHide = Boolean(this.openTrigger());
    }

    closeAll() {
      clearTimeout(this.timer);
      this.triggers.forEach((trigger) => this.setOpen(trigger, false));
    }
  }

  customElements.define('isshynice-mega-nav', IsshyNiceMegaNav);
}
