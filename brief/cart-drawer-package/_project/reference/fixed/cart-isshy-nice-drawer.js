class CartDrawer extends HTMLElement {
  constructor() {
    super();

    this.addEventListener('keyup', (evt) => evt.code === 'Escape' && this.close());
    // Delegated, so it keeps working after the drawer HTML is replaced
    this.addEventListener('click', (evt) => {
      if (evt.target.id === 'CartDrawer-Overlay') this.close();
    });
    this.setHeaderCartIconAccessibility();

    // While the free gift is being added or removed, block changes to the cart.
    // Capture runs on this element first, before the item, upsell and checkout handlers.
    // The close button, overlay and Escape key still work.
    const blockWhileGiftUpdates = (evt) => {
      if (!this.dataset.giftBusy) return;
      if (!evt.target.closest?.('cart-drawer-items, cart-upsells, .cart__ctas')) return;
      if (evt.type === 'keydown' && evt.key === 'Tab') return;
      evt.preventDefault();
      evt.stopImmediatePropagation();
    };
    ['click', 'change', 'input', 'keydown', 'submit'].forEach((type) =>
      this.addEventListener(type, blockWhileGiftUpdates, true)
    );
  }

  // action: 'add', 'remove' or 'update' to lock the drawer, or null to unlock it
  setGiftBusy(action) {
    if (action) {
      this.dataset.giftBusy = action;
    } else {
      delete this.dataset.giftBusy;
    }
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
    });

    this.addEventListener(
      'transitionend',
      () => {
        this.resetFocusTrap();
      },
      { once: true },
    );

    document.body.classList.add('overflow-hidden');
    document.body.style.setProperty('overflow', 'hidden', 'important'); // this is just while rebuy is still active

    // cart-drawer-items is a CartItems subclass that extends createViewEventElement.
    // Its `view-event-trigger="manual"` skips auto-dispatch on connect; we fire
    // it here when the drawer opens, with `context: 'dialog'` from the payload attribute.
    this.querySelector('cart-drawer-items')?.dispatchViewEvent();
  }

  // Call after replacing the drawer HTML while it is open. The close button lives in
  // the header, so the whole drawer is the trap container even when the cart is empty.
  resetFocusTrap() {
    if (!this.classList.contains('active')) return;
    const container = this.querySelector('#CartDrawer');
    const focusElement = this.querySelector('.drawer__inner') || this.querySelector('.drawer__close');
    if (container && focusElement) trapFocus(container, focusElement);
  }

  close() {
    this.classList.remove('active');
    removeTrapFocus(this.activeElement);
    document.body.classList.remove('overflow-hidden');
    document.body.style.removeProperty('overflow');
    // While the Rebuy embed is active it can still lock the page, so only override it when needed
    if (getComputedStyle(document.body).overflowY === 'hidden') {
      document.body.style.setProperty('overflow', 'auto', 'important');
    }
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
      if (this.classList.contains('active')) {
        this.resetFocusTrap();
      } else {
        this.open();
      }
    });
  }

  getSectionInnerHTML(html, selector = '.shopify-section') {
    // new DOMParser() creates a tool that can turn text into a document.
    // The parseFromString() method of the DOMParser interface parses an input containing either HTML or XML, returning a Document with the type given in the contentType property. parseFromString(input, mimeType)
    // note that The incoming html is already a string, so it gets converted into a document first. to search for the inner html
    const parsedHTML = new DOMParser().parseFromString(html, 'text/html')
    return parsedHTML.querySelector(selector).innerHTML;
  }

  getSectionsToRender() {
    return [
      {
        id: 'isshy-nice-cart',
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
        section: 'isshy-nice-cart',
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

// theme.liquid redirects /cart here with ?open-cart=true
(() => {
  const url = new URL(window.location.href);
  if (url.searchParams.get('open-cart') !== 'true') return;

  // Clean the URL so a refresh or a shared link does not reopen the drawer
  url.searchParams.delete('open-cart');
  window.history.replaceState(window.history.state, '', url);

  document.querySelector('#isshy-nice-cart-drawer')?.open(document.querySelector('#cart-icon-bubble'));
})();
