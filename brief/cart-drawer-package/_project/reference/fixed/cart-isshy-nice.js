class CartRemoveButton extends HTMLElement {
  constructor() {
    super(); // allows us to use `this` in the constructor and extend a built‑in element

    this.addEventListener('click', (event) => {
      event.preventDefault();
      // this.closest returns the first ancestor that matches the selector.
      const cartItems = this.closest('cart-items') || this.closest('cart-drawer-items');
      cartItems.updateQuantity(this.dataset.index, 0, event);
    });
  }
}

customElements.define('cart-remove-button', CartRemoveButton);

// cart-drawer-items inherit from this class
// window.StandardEvents.createViewEventElement(HTMLElement) is a factory function that creates a class that extends HTMLElement and adds the ability to dispatch view events like cart:view and cart:lines-update. This is used to track user interactions with the cart and send data to analytics platforms.
class CartItems extends window.StandardEvents.createViewEventElement(HTMLElement) {
  constructor() {
    super();
    this.lineItemStatusElement =
      document.getElementById('shopping-cart-line-item-status') || document.getElementById('CartDrawer-LineItemStatus');

      // Debounce the onChange event to avoid multiple rapid calls to updateQuantity
      // wait for ON_CHANGE_DEBOUNCE_TIMER milliseconds before calling onChange
      // note that the debounce function exists in global.js as function debounce(fn, wait) {
    const debouncedOnChange = debounce((event) => {
      this.onChange(event);
      // from constants.js const ON_CHANGE_DEBOUNCE_TIMER = 300;
    }, ON_CHANGE_DEBOUNCE_TIMER);

    // change event fires on form controls like inputs select and textareas
    // we are able to listen to change event of the input nested inside this component is because quantity input made sure to dispatch the event and bubbles true
    this.addEventListener('change', debouncedOnChange.bind(this));
  }

  // used to unsubscribe from the cartUpdate event when the element is disconnected
  // all instance of cart-items will have it's own cartUpdateUnsubscriber, so when one instance is disconnected, it will not affect other instances
  // new class field syntax (ES2022).
  cartUpdateUnsubscriber = undefined;

  // used to store the promise of the fetchCartData method to avoid multiple concurrent calls
  // all instance of CartItems will share the same promise, so if one instance is fetching the cart data, other instances will wait for that promise to resolve instead of making a new request
  static pendingCartDataPromise = null;

  // Lets a late, older drawer response be ignored
  static latestDrawerRequest = 0;

  connectedCallback() {
    // The factory base class auto-dispatches cart:view from the
    // `view-event-payload` attribute (Liquid filter output). The drawer
    // sets `view-event-trigger="manual"` to skip auto-dispatch.
    // this is to ensure It calls the parent class’s connectedCallback() created by createViewEventElement(HTMLElement
    super.connectedCallback();

    // from constants.js const PUB_SUB_EVENTS = { cartUpdate: 'cartUpdate' };
    // subscribe() is part of Shopify’s internal event bus. listen for global cart events such as: cartUpdate, cart:lines-update, cart:view, etc. and call the callback function when the event is published.
    // check constants.js for PUB_SUB_EVENTS
    this.cartUpdateUnsubscriber = subscribe(PUB_SUB_EVENTS.cartUpdate, (event) => {
      // if the event source is cart-items, it means that the event was triggered by this instance of cart-items, so we don't need to call onCartUpdate again to avoid infinite loop
      if (event.source === 'cart-items') return;
      // event handler ultimately returns a promise that resolves to underfined
      // we can use this this.onCartUpdate().then(() to do something after the cart is updated, but we don't need to do that here, so we just return the promise and let it resolve on its own
      return this.onCartUpdate();
    });
  }

  // True for gift lines the drawer hides. Keep in sync with isshy-nice-cart.liquid.
  static isHiddenGift(item) {
    return item.properties?.['Free gift'] === 'Added by promotion' && item.final_line_price === 0;
  }

  // Fetches the full cart shape (used to resolve the cart:lines-update event
  // promise after /cart/add.js, which only returns the added line — not the
  // post-mutation cart aggregates). De-duplicated across concurrent callers.
  // returns the full cart JSON. so far being used by product.js
  static fetchCartData() {
    // make sure that there is no pending promise before making a new request, if there is a pending promise, return that promise instead of making a new request
    if (!CartItems.pendingCartDataPromise) {
      // fetch the whole cart object
      const pendingCartDataPromise = fetch(`${routes.cart_url}.json`)
        .then((response) => response.json())
        .catch(() => null)
        .finally(() => {
          if (CartItems.pendingCartDataPromise === pendingCartDataPromise) CartItems.pendingCartDataPromise = null;
        });

      // store the promise in the static property so that other instances can use it
      CartItems.pendingCartDataPromise = pendingCartDataPromise;
    }
    return CartItems.pendingCartDataPromise;
  }

  disconnectedCallback() {
    if (this.cartUpdateUnsubscriber) {
      this.cartUpdateUnsubscriber();
    }
  }

  // this is to restore the quantity input value to the original value when the user enters an invalid quantity and presses enter, so that the user can see the original value and try again
  resetQuantityInput(id) {
    const input = this.querySelector(`#Quantity-${id}`) || this.querySelector(`#Drawer-quantity-${id}`);
    if (!input) return;
    input.value = input.getAttribute('value');
    this.isEnterPressed = false;
  }

  // note that setCustomValidity() and reportValidity() are native HTML5 input APIs
  setValidity(event, index, message) {
    event.target.setCustomValidity(message);
    event.target.reportValidity();
    this.resetQuantityInput(index);
    // event.target.select() is a native browser method
    event.target.select();
  }

  validateQuantity(event) {
    const inputValue = parseInt(event.target.value);
    const index = event.target.dataset.index;
    let message = '';

    if (inputValue < event.target.dataset.min) {
      message = window.quickOrderListStrings.min_error.replace('[min]', event.target.dataset.min);
    } else if (inputValue > parseInt(event.target.max)) {
      message = window.quickOrderListStrings.max_error.replace('[max]', event.target.max);
    } else if (inputValue % parseInt(event.target.step) !== 0) {
      message = window.quickOrderListStrings.step_error.replace('[step]', event.target.step);
    }

    if (message) {
      this.setValidity(event, index, message);
    } else { // when the input value is valid, we need to clear the custom validity message and call reportValidity() to update the UI, then call updateQuantity() to update the cart
      event.target.setCustomValidity('');
      event.target.reportValidity();
      this.updateQuantity(
        index,
        inputValue,
        event,
        document.activeElement.getAttribute('name'),
        event.target.dataset.quantityVariantId
      );
    }
  }

  onChange(event) {
    this.validateQuantity(event);
  }

  // basically is just a listener for when the cart is updated not by the cart-item input but by other means such as add to cart button in the pdp or the collection page
  // “Redraw the cart UI using server-rendered HTML.”
  onCartUpdate() {
    if (this.tagName === 'CART-DRAWER-ITEMS') {
      // Redraw the drawer and the header cart count together
      const request = ++CartItems.latestDrawerRequest;
      return fetch(`${routes.cart_url}?sections=isshy-nice-cart,cart-icon-bubble`)
        .then((response) => response.json())
        .then((sections) => {
          if (request !== CartItems.latestDrawerRequest) return;
          const parse = (id) => new DOMParser().parseFromString(sections[id], 'text/html');
          const html = parse('isshy-nice-cart');
          const drawer = document.querySelector('#isshy-nice-cart-drawer');
          const sourceDrawer = html.querySelector('#isshy-nice-cart-drawer');
          const getScrollArea = () => drawer.querySelector('.isshy-nice-cart-scrollable-area');
          const scrollTop = getScrollArea()?.scrollTop ?? 0;

          drawer.querySelector('#CartDrawer').replaceWith(sourceDrawer.querySelector('#CartDrawer'));
          drawer.classList.toggle('is-empty', sourceDrawer.classList.contains('is-empty'));
          drawer.resetFocusTrap?.();
          if (getScrollArea()) getScrollArea().scrollTop = scrollTop;

          const bubble = document.getElementById('cart-icon-bubble');
          const sourceBubble = parse('cart-icon-bubble').querySelector('.shopify-section');
          if (bubble && sourceBubble) bubble.innerHTML = sourceBubble.innerHTML;
        })
        .catch((e) => {
          console.error(e);
        });
    } else {
      return fetch(`${routes.cart_url}?section_id=main-cart-items`)
        .then((response) => response.text())
        .then((responseText) => {
          const html = new DOMParser().parseFromString(responseText, 'text/html');
          const sourceQty = html.querySelector('cart-items');
          this.innerHTML = sourceQty.innerHTML;
        })
        .catch((e) => {
          console.error(e);
        });
    }
  }

  // cart version of the onCartUpdate().. .used when user in on thefull cart page and the cart is updated by other means such as add to cart button in the pdp or the collection page
  getSectionsToRender() {
    return [
      {
        id: 'main-cart-items',
        section: document.getElementById('main-cart-items').dataset.id,
        selector: '.js-contents',
      },
      {
        id: 'cart-icon-bubble',
        section: 'cart-icon-bubble',
        selector: '.shopify-section',
      },
      {
        id: 'cart-live-region-text',
        section: 'cart-live-region-text',
        selector: '.shopify-section',
      },
      {
        id: 'main-cart-footer',
        section: document.getElementById('main-cart-footer').dataset.id,
        selector: '.js-contents',
      },
    ];
  }

  updateQuantity(line, quantity, event, name, variantId) {
    // instanceof checks whether an object was created from a specific class.
    // ternary operator if what is being clicked is remove button otherwise it is a quantity input change event
    // used for cartPerformanceUpdateMarker a performance marker to measure the time it takes for the cart to update after a user action. It is used in conjunction with CartPerformance.measureFromMarker() to measure the time from the user action to the paint of the updated sections. 
    const eventTarget = event.currentTarget instanceof CartRemoveButton ? 'clear' : 'change';
    // CartPerformance is a globally available class, see global.js for more details. It is used to measure the performance of the cart update process, from user action to paint updated sections.
    const cartPerformanceUpdateMarker = CartPerformance.createStartingMarker(`${eventTarget}:user-action`);

    this.enableLoading(line);

    // ternary operator if quantity is zero then action is remove otherwise it is update
    // note that only the delete button can set the quantity to zero, the quantity input cannot set the quantity to zero because it has a min value of 1
    const action = quantity === 0 ? 'remove' : 'update';
    const quantityInput = this.querySelector(`#Quantity-${line}`) || this.querySelector(`#Drawer-quantity-${line}`);
    const lineVariantId = variantId || quantityInput?.dataset.quantityVariantId;
    const lineKey = quantityInput?.dataset.quantityLineKey;
    // This creates a deferred promise that will be resolved later when the cart update finishes.
    const linesUpdateDeferred = this.createCartLinesUpdateEvent(action, lineVariantId, quantity, lineKey);

    // Cache sections before the fetch so we read dataset.id while elements still exist in the DOM
    const sectionsToRender = this.getSectionsToRender();

    // you have the option to request which cart section to receive from shopify as rendered html, so that you can replace the cart sections in the DOM with the new html without having to reload the whole page. This is done by sending a POST request to /cart/change.js with the line item and quantity, and the sections to render in the body of the request.
    const body = JSON.stringify({
      // The line key still points at the right product if a gift was added or removed meanwhile
      ...(lineKey ? { id: lineKey } : { line }),
      quantity,
      sections: sectionsToRender.map((section) => section.section),
      sections_url: window.location.pathname,
    });

    fetch(`${routes.cart_change_url}`, { ...fetchConfig(), ...{ body } })
      .then((response) => {
        return response.text();
      })
      .then((state) => {
        const parsedState = JSON.parse(state);
        // Some failures return { status, message, description } without `errors`
        if (!parsedState.errors && !Array.isArray(parsedState.items)) {
          parsedState.errors = parsedState.description || parsedState.message || window.cartStrings.error;
        }

        if (parsedState.errors) {
          this.dispatchCartErrorEvent(parsedState.errors, 'INVALID');
          linesUpdateDeferred?.reject(new Error(parsedState.errors));
        } else {
          this.resolveCartLinesUpdate(linesUpdateDeferred, parsedState);
        }

        // Shopify measures how long it takes the browser to paint the updated cart sections
        CartPerformance.measure(`${eventTarget}:paint-updated-sections`, () => {
          const quantityElement =
            document.getElementById(`Quantity-${line}`) || document.getElementById(`Drawer-quantity-${line}`);
          const items = this.querySelectorAll('.cart-item');

          if (parsedState.errors) {
            if (quantityElement) quantityElement.value = quantityElement.getAttribute('value');
            this.updateLiveRegions(line, parsedState.errors);
            return;
          }

          this.classList.toggle('is-empty', parsedState.item_count === 0);
          const cartDrawerWrapper = document.querySelector('cart-drawer');
          const cartFooter = document.getElementById('main-cart-footer');

          if (cartFooter) cartFooter.classList.toggle('is-empty', parsedState.item_count === 0);
          if (cartDrawerWrapper) cartDrawerWrapper.classList.toggle('is-empty', parsedState.item_count === 0);

          // remember that parsedstate returns sections an object with html for each section 
          // we replace cart items, cart footer, cart bubble, live region etc
          const getScrollArea = () => document.querySelector('.isshy-nice-cart-scrollable-area');
          const scrollTop = getScrollArea()?.scrollTop ?? 0;
          sectionsToRender.forEach((section) => {
            const elementToReplace =
              document.getElementById(section.id).querySelector(section.selector) ||
              document.getElementById(section.id);
            elementToReplace.innerHTML = this.getSectionInnerHTML(
              parsedState.sections[section.section],
              section.selector
            );
          });
          if (getScrollArea()) getScrollArea().scrollTop = scrollTop;
          const updatedValue = parsedState.items[line - 1] ? parsedState.items[line - 1].quantity : undefined;
          let message = '';
          // The drawer hides free gifts, so leave them out of the comparison
          const visibleCount =
            this.tagName === 'CART-DRAWER-ITEMS'
              ? parsedState.items.filter((item) => !CartItems.isHiddenGift(item)).length
              : parsedState.items.length;
          if (quantityElement && items.length === visibleCount && updatedValue !== parseInt(quantityElement.value)) {
            if (typeof updatedValue === 'undefined') {
              message = window.cartStrings.error;
            } else {
              message = window.cartStrings.quantityError.replace('[quantity]', updatedValue);
            }
          }
          this.updateLiveRegions(line, message);

          const lineItem =
            document.getElementById(`CartItem-${line}`) || document.getElementById(`CartDrawer-Item-${line}`);
          if (lineItem && lineItem.querySelector(`[name="${name}"]`)) {
            cartDrawerWrapper
              ? trapFocus(cartDrawerWrapper, lineItem.querySelector(`[name="${name}"]`))
              : lineItem.querySelector(`[name="${name}"]`).focus();
          } else if (parsedState.item_count === 0 && cartDrawerWrapper?.querySelector('.drawer__inner-empty')) {
            trapFocus(cartDrawerWrapper, cartDrawerWrapper.querySelector('.drawer__inner-empty a'));
          } else if (document.querySelector('.cart-item') && cartDrawerWrapper) {
            trapFocus(cartDrawerWrapper, document.querySelector('.cart-item__name'));
          }
        });

        // Publish cart update event to trigger drawer and other cart updates 
        publish(PUB_SUB_EVENTS.cartUpdate, { source: 'cart-items', cartData: parsedState, variantId: variantId });
      })
      .catch((e) => {
        this.querySelectorAll('.loading__spinner').forEach((overlay) => overlay.classList.add('hidden'));
        const errors = document.getElementById('cart-errors') || document.getElementById('CartDrawer-CartErrors');
        if (errors) errors.textContent = window.cartStrings.error;
        this.dispatchCartErrorEvent(window.cartStrings.error, 'SERVICE_UNAVAILABLE');
        linesUpdateDeferred?.reject(e);
      })
      .finally(() => {
        this.disableLoading(line);
        CartPerformance.measureFromMarker(`${eventTarget}:user-action`, cartPerformanceUpdateMarker);
      });
  }

  createCartLinesUpdateEvent(action, variantId, quantity, lineKey) {
    const { CartLinesUpdateEvent } = window.StandardEvents || {};
    if (!CartLinesUpdateEvent || !variantId) return null;
    // No AJAX line key on the row — likely cached HTML rendered before this
    // attribute landed. Skip dispatch rather than emit an event with id: ''.
    if (!lineKey) return null;

    const deferred = CartLinesUpdateEvent.createPromise();
    this.dispatchEvent(
      new CartLinesUpdateEvent({
        action,
        context: 'cart',
        lines: [{ id: lineKey, quantity }],
        promise: deferred.promise,
      })
    );
    return deferred;
  }

  resolveCartLinesUpdate(deferred, parsedState) {
    if (!deferred) return;
    const { CartLinesUpdateEvent } = window.StandardEvents || {};
    if (!CartLinesUpdateEvent) return;

    deferred.resolve({ cart: CartLinesUpdateEvent.createCartFromAjaxResponse(parsedState) });
  }

  dispatchCartErrorEvent(message, code) {
    const { CartErrorEvent } = window.StandardEvents || {};
    if (!CartErrorEvent) return;
    this.dispatchEvent(new CartErrorEvent({ error: message, code }));
  }

  updateLiveRegions(line, message) {
    const lineItemError =
      document.getElementById(`Line-item-error-${line}`) || document.getElementById(`CartDrawer-LineItemError-${line}`);
    if (lineItemError) lineItemError.querySelector('.cart-item__error-text').textContent = message;

    this.lineItemStatusElement.setAttribute('aria-hidden', true);

    const cartStatus =
      document.getElementById('cart-live-region-text') || document.getElementById('CartDrawer-LiveRegionText');
    cartStatus.setAttribute('aria-hidden', false);

    setTimeout(() => {
      cartStatus.setAttribute('aria-hidden', true);
    }, 1000);
  }

  getSectionInnerHTML(html, selector) {
    return new DOMParser().parseFromString(html, 'text/html').querySelector(selector).innerHTML;
  }

  enableLoading(line) {
    const mainCartItems = document.getElementById('main-cart-items') || document.getElementById('CartDrawer-CartItems');
    mainCartItems.classList.add('cart__items--disabled');

    const cartItemElements = this.querySelectorAll(`#CartItem-${line} .loading__spinner`);
    const cartDrawerItemElements = this.querySelectorAll(`#CartDrawer-Item-${line} .loading__spinner`);

    [...cartItemElements, ...cartDrawerItemElements].forEach((overlay) => overlay.classList.remove('hidden'));

    document.activeElement.blur();
    this.lineItemStatusElement.setAttribute('aria-hidden', false);
  }

  disableLoading(line) {
    const mainCartItems = document.getElementById('main-cart-items') || document.getElementById('CartDrawer-CartItems');
    mainCartItems.classList.remove('cart__items--disabled');

    const cartItemElements = this.querySelectorAll(`#CartItem-${line} .loading__spinner`);
    const cartDrawerItemElements = this.querySelectorAll(`#CartDrawer-Item-${line} .loading__spinner`);

    cartItemElements.forEach((overlay) => overlay.classList.add('hidden'));
    cartDrawerItemElements.forEach((overlay) => overlay.classList.add('hidden'));
  }
}

customElements.define('cart-items', CartItems);

if (!customElements.get('cart-note')) {
  customElements.define(
    'cart-note',
    class CartNote extends HTMLElement {
      constructor() {
        super();

        this.addEventListener(
          'input',
          debounce((event) => {
            const newNote = event.target.value;
            const noteDeferred = this.dispatchNoteUpdateEvent(newNote);

            const body = JSON.stringify({ note: newNote });
            fetch(`${routes.cart_update_url}`, { ...fetchConfig(), ...{ body } })
              .then((r) => r.json())
              .then((cart) => {
                if (!cart || cart.errors) {
                  throw Object.assign(new Error(cart?.errors), { code: 'INVALID' });
                }

                if (noteDeferred) {
                  const { CartNoteUpdateEvent } = window.StandardEvents || {};
                  if (CartNoteUpdateEvent) {
                    noteDeferred.resolve({ cart: CartNoteUpdateEvent.createCartFromAjaxResponse(cart) });
                  }
                }
                CartPerformance.measureFromEvent('note-update:user-action', event);
              })
              .catch((e) => {
                noteDeferred?.reject(e);
                const { CartErrorEvent } = window.StandardEvents || {};
                if (CartErrorEvent) {
                  this.dispatchEvent(
                    new CartErrorEvent({
                      error: e.message || 'Note update failed',
                      code: e.code || 'SERVICE_UNAVAILABLE',
                    })
                  );
                }
              });
          }, ON_CHANGE_DEBOUNCE_TIMER)
        );
      }

      dispatchNoteUpdateEvent(newNote) {
        const { CartNoteUpdateEvent } = window.StandardEvents || {};
        if (!CartNoteUpdateEvent) return null;

        const context = this.closest('dialog') || this.closest('cart-drawer') ? 'dialog' : 'cart';
        const deferred = CartNoteUpdateEvent.createPromise();

        this.dispatchEvent(
          new CartNoteUpdateEvent({
            context,
            note: newNote,
            promise: deferred.promise,
          })
        );

        return deferred;
      }
    }
  );
}

if (!customElements.get('quantity-popover')) {
  customElements.define(
    'quantity-popover',
    class QuantityPopover extends HTMLElement {
      constructor() {
        super();
        this.mql = window.matchMedia('(min-width: 990px)');
        this.mqlTablet = window.matchMedia('(min-width: 750px)');
        this.infoButtonDesktop = this.querySelector('.quantity-popover__info-button--icon-only');
        this.infoButtonMobile = this.querySelector('.quantity-popover__info-button--icon-with-label');
        this.popoverInfo = this.querySelector('.quantity-popover__info');
        this.closeButton = this.querySelector('.button-close');
        this.eventMouseEnterHappened = false;

        if (this.closeButton) {
          this.closeButton.addEventListener('click', this.closePopover.bind(this));
        }

        if (this.popoverInfo && this.infoButtonDesktop && this.mqlTablet.matches) {
          this.popoverInfo.addEventListener('mouseleave', this.closePopover.bind(this));
        }

        if (this.infoButtonDesktop) {
          this.infoButtonDesktop.addEventListener('click', this.togglePopover.bind(this));
          this.infoButtonDesktop.addEventListener('focusout', this.closePopover.bind(this));
        }

        if (this.infoButtonMobile) {
          this.infoButtonMobile.addEventListener('click', this.togglePopover.bind(this));
        }

        if (this.infoButtonDesktop && this.mqlTablet.matches) {
          this.infoButtonDesktop.addEventListener('mouseenter', this.togglePopover.bind(this));
          this.infoButtonDesktop.addEventListener('mouseleave', this.closePopover.bind(this));
        }
      }

      togglePopover(event) {
        event.preventDefault();
        if (event.type === 'mouseenter') {
          this.eventMouseEnterHappened = true;
        }

        if (event.type === 'click' && this.eventMouseEnterHappened) return;

        const button = this.infoButtonDesktop && this.mql.matches ? this.infoButtonDesktop : this.infoButtonMobile;
        const isExpanded = button.getAttribute('aria-expanded') === 'true';

        if ((this.mql.matches && !isExpanded) || event.type === 'click') {
          button.setAttribute('aria-expanded', !isExpanded);

          this.popoverInfo.toggleAttribute('hidden');

          button.classList.toggle('quantity-popover__info-button--open');

          this.infoButtonDesktop?.classList.add('quantity-popover__info-button--icon-only--animation');
        }

        const isOpen = button.getAttribute('aria-expanded') === 'true';

        if (isOpen && event.type !== 'mouseenter') {
          button.focus();
          button.addEventListener('keyup', (e) => {
            if (e.key === 'Escape') {
              this.closePopover(e);
            }
          });
        }
      }

      closePopover(event) {
        event.preventDefault();
        const isButtonChild = this.infoButtonDesktop?.contains(event.relatedTarget);
        const isPopoverChild = this.popoverInfo.contains(event.relatedTarget);

        const button = this.infoButtonDesktop && this.mql.matches ? this.infoButtonDesktop : this.infoButtonMobile;

        if (!isButtonChild && !isPopoverChild) {
          button.setAttribute('aria-expanded', 'false');
          button.classList.remove('quantity-popover__info-button--open');
          this.popoverInfo.setAttribute('hidden', '');
          this.infoButtonDesktop?.classList.remove('quantity-popover__info-button--icon-only--animation');
        }

        this.eventMouseEnterHappened = false;
      }
    }
  );
}
