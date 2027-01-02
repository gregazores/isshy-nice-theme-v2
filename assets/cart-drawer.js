class CartDrawer extends HTMLElement {
  constructor() {
    super();

    this.addEventListener('keyup', (evt) => evt.code === 'Escape' && this.close());

    // IsshyNice: while the free gift is being added or removed (setGiftBusy), block the
    // items, quantities, discount code and checkout, by mouse and by keyboard.
    // Close, Escape and Tab still work. Listening on <cart-drawer>, in the capture
    // phase, so the guard survives every redraw and runs before Dawn's handlers.
    const blockWhileGiftBusy = (event) => {
      if (!this.dataset.giftBusy) return;
      if (!event.target.closest?.('cart-drawer-items, .drawer__footer, cart-upsells')) return;
      if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Escape')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    ['click', 'keydown', 'submit'].forEach((type) => this.addEventListener(type, blockWhileGiftBusy, true));

    this.querySelector('#CartDrawer-Overlay').addEventListener('click', this.close.bind(this));
    this.setHeaderCartIconAccessibility();
  }

  setHeaderCartIconAccessibility() {
    const cartLink = document.querySelector('#cart-icon-bubble');
    if (!cartLink) return;

    cartLink.setAttribute('role', 'button');
    cartLink.setAttribute('aria-haspopup', 'dialog');
    cartLink.addEventListener('click', (event) => {
      event.preventDefault();
      this.open(cartLink);
    });
    cartLink.addEventListener('keydown', (event) => {
      if (event.code.toUpperCase() === 'SPACE') {
        event.preventDefault();
        this.open(cartLink);
      }
    });
  }

  open(triggeredBy) {
    if (this.classList.contains('active')) return;
    if (triggeredBy) this.setActiveElement(triggeredBy);
    const cartDrawerNote = this.querySelector('[id^="Details-"] summary');
    if (cartDrawerNote && !cartDrawerNote.hasAttribute('role')) this.setSummaryAccessibility(cartDrawerNote);
    // here the animation doesn't seem to always get triggered. A timeout seem to help
    setTimeout(() => {
      this.classList.add('animate', 'active');

      // IsshyNice: with reduced motion the slide is 0ms and transitionend never fires,
      // so trap focus straight away; otherwise wait for the slide, as Dawn does.
      const trap = () => {
        const containerToTrapFocusOn = this.classList.contains('is-empty')
          ? this.querySelector('.drawer__inner-empty')
          : document.getElementById('CartDrawer');
        const focusElement = this.querySelector('.drawer__inner') || this.querySelector('.drawer__close');
        trapFocus(containerToTrapFocusOn, focusElement);
      };
      const inner = this.querySelector('.drawer__inner');
      const slides = inner && parseFloat(getComputedStyle(inner).transitionDuration) > 0;
      if (slides) this.addEventListener('transitionend', trap, { once: true });
      else trap();
    });

    document.body.classList.add('overflow-hidden');

    // cart-drawer-items is a CartItems subclass that extends createViewEventElement.
    // Its `view-event-trigger="manual"` skips auto-dispatch on connect; we fire
    // it here when the drawer opens, with `context: 'dialog'` from the payload attribute.
    this.querySelector('cart-drawer-items')?.dispatchViewEvent();
  }

  close() {
    this.classList.remove('active');
    removeTrapFocus(this.activeElement);
    document.body.classList.remove('overflow-hidden');
  }

  // IsshyNice: the free gift lock, called by assets/cart-gift.js. action is 'add', 'remove'
  // or 'update' to lock, null to unlock. The CSS (isshynice-cart-drawer.css) dims the
  // blocked areas and shows the matching loading text from [data-gift-busy].
  setGiftBusy(action) {
    clearTimeout(this.giftBusyTimer);
    if (action) {
      this.dataset.giftBusy = action;
      // Never locked for more than 10 seconds, whatever happens to the requests
      this.giftBusyTimer = setTimeout(() => this.setGiftBusy(null), 10000);
    } else {
      delete this.dataset.giftBusy;
    }
  }

  // IsshyNice: shows the gift error line (snippets/cart-gift-progress.liquid) until the
  // next gift change succeeds. An attribute here survives the redraws.
  setGiftError(on) {
    this.toggleAttribute('data-gift-error', on);
  }

  setSummaryAccessibility(cartDrawerNote) {
    cartDrawerNote.setAttribute('role', 'button');
    cartDrawerNote.setAttribute('aria-expanded', 'false');

    if (cartDrawerNote.nextElementSibling.getAttribute('id')) {
      cartDrawerNote.setAttribute('aria-controls', cartDrawerNote.nextElementSibling.id);
    }

    cartDrawerNote.addEventListener('click', (event) => {
      event.currentTarget.setAttribute('aria-expanded', !event.currentTarget.closest('details').hasAttribute('open'));
    });

    cartDrawerNote.parentElement.addEventListener('keyup', onKeyUpEscape);
  }

  renderContents(parsedState) {
    // IsshyNice: Dawn removed is-empty from .drawer__inner, but the class is on <cart-drawer>.
    // renderContents only runs after an add, so the cart is never empty here.
    this.classList.remove('is-empty');
    this.productId = parsedState.id;
    this.getSectionsToRender().forEach((section) => {
      const sectionElement = section.selector
        ? document.querySelector(section.selector)
        : document.getElementById(section.id);

      if (!sectionElement) return;
      sectionElement.innerHTML = this.getSectionInnerHTML(parsedState.sections[section.id], section.selector);
    });

    setTimeout(() => {
      this.querySelector('#CartDrawer-Overlay').addEventListener('click', this.close.bind(this));
      this.open();
    });
  }

  getSectionInnerHTML(html, selector = '.shopify-section') {
    return new DOMParser().parseFromString(html, 'text/html').querySelector(selector).innerHTML;
  }

  getSectionsToRender() {
    return [
      {
        id: 'cart-drawer',
        selector: '#CartDrawer',
      },
      {
        id: 'cart-icon-bubble',
      },
    ];
  }

  getSectionDOM(html, selector = '.shopify-section') {
    return new DOMParser().parseFromString(html, 'text/html').querySelector(selector);
  }

  setActiveElement(element) {
    this.activeElement = element;
  }
}

customElements.define('cart-drawer', CartDrawer);

class CartDrawerItems extends CartItems {
  getSectionsToRender() {
    return [
      {
        id: 'CartDrawer',
        section: 'cart-drawer',
        selector: '.drawer__inner',
      },
      {
        id: 'cart-icon-bubble',
        section: 'cart-icon-bubble',
        selector: '.shopify-section',
      },
    ];
  }
}

customElements.define('cart-drawer-items', CartDrawerItems);

// IsshyNice: layout/theme.liquid sends /cart here with ?open-cart=true. Open the drawer, and
// remove the parameter so a refresh, Back or a shared link doesn't open it again.
// Other parameters (utm_source, discount…) stay in the address.
(() => {
  const url = new URL(window.location.href);
  if (url.searchParams.get('open-cart') !== 'true') return;
  url.searchParams.delete('open-cart');
  window.history.replaceState(window.history.state, '', url);
  document.querySelector('cart-drawer')?.open(document.getElementById('cart-icon-bubble'));
})();
