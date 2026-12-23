if (!customElements.get('birthday-gift-container')) {
  customElements.define('birthday-gift-container', class BirthdayGiftContainer extends HTMLElement {
    constructor() {
      super();
      this.onCartAdd = this.onCartAdd.bind(this);
      this.sectionId = this.dataset.sectionId; 
      this.isHandlingExternal = false;
      this.debouncedHandleCartUpdate = null;

    }

    connectedCallback() {
      if (!this.sectionId) {
        this.sectionId = this.dataset.sectionId;
      }

      // // Wrap the core GWP logic in a debounce (e.g. 150–250ms)
      // this.debouncedHandleCartUpdate = debounce(async (event) => {
      //   if (event.source === 'birthday-gift-container') return; // make sure that the event is not coming from birthday-gift-container but doesn't make any sense for now since we don't dispatch event originating from birthday-gift-container
      //   if (this.isHandlingExternal) return;

      //   this.isHandlingExternal = true;
      //   try {
      //     let cart = event.cartData;
      //     if (!cart || !Array.isArray(cart.items)) {
      //       cart = await CartItems.fetchCartData();
      //     }
      //     if (!cart) return;

      //     await this.processCartChangeFromOutside(cart);
      //   } finally {
      //     this.isHandlingExternal = false;
      //   }
      // }, 200);

      this.unsubscribe = subscribe(PUB_SUB_EVENTS.cartUpdate, this.onCartAdd);

    }

    disconnectedCallback() {
      this.unsubscribe && this.unsubscribe();
    }

    onCartAdd() {
      return this.renderBirthdayGiftSection();
    }

    async renderBirthdayGiftSection() {
      if (!this.sectionId) return;
      const request = (this.latestRequest = (this.latestRequest || 0) + 1);

      try {
        const response = await fetch(
          `${window.location.pathname}?section_id=${encodeURIComponent(this.sectionId)}`
        );
        if (!response.ok) throw new Error(`Section refresh failed (${response.status})`);

        const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
        const newContent = doc.querySelector('birthday-gift-container[data-section-id]');
        // Ignore an older response that arrives late, and never blank the list
        if (request !== this.latestRequest || !newContent) return;

        this.innerHTML = newContent.innerHTML;
        const message = document.querySelector(`#shopify-section-${this.sectionId} .section-head p`);
        const newMessage = doc.querySelector('.section-head p');
        if (message && newMessage) message.replaceWith(newMessage);
      } catch (e) {
        console.error(e);
      }
    }
  });
}


if (!customElements.get('product-form-gift')) {
  customElements.define('product-form-gift', class ProductFormGift extends HTMLElement { // we can make this class inherit from product from but at this time the script is not accesible from here
    // Shared by every card, so two gifts cannot be added at the same time
    static isAdding = false;

    constructor() {
      super();
    }

    connectedCallback() {

      this.form = this.querySelector('form');
      if(this.form) {
        this.form.querySelector('[name=id]').disabled = false; // note that in the product-form.js this is the same as get variantIdInput() return this.form.querySelector('[name=id]');
        this.form.addEventListener('submit', this.onSubmitHandler.bind(this));
      }

      // but this would only apply for native dawn cart-drawer and cart page 
      this.cart = document.querySelector('cart-notification') || document.querySelector('cart-drawer');
      this.submitButton = this.querySelector('[type="submit"]');
      this.submitButtonText = this.submitButton?.querySelector('span');
      // Customers who cannot claim get a message instead of a button
      if (this.submitButton && document.querySelector('cart-drawer')) this.submitButton.setAttribute('aria-haspopup', 'dialog');
      
      this.hideErrors = this.dataset.hideErrors === 'true';

    }

    disableForm() {
      if(this.submitButton) {
        this.submitButton.setAttribute('aria-disabled', true);
        this.submitButton.classList.add('loading');

        // 🔹 Actually disable the button
        this.submitButton.disabled = true;
      }

      //this.querySelector('.loading-overlay__spinner').classList.remove('hidden');
      const spinner = this.querySelector('.loading-overlay__spinner');
      if (spinner) spinner.classList.remove('hidden');
    }

    enableForm() {
      if(this.submitButton) {
        this.submitButton.removeAttribute('aria-disabled');
        this.submitButton.classList.remove('loading');
      }

      this.querySelector('.loading-overlay__spinner').classList.add('hidden');

    }

    onSubmitHandler(evt) {
      evt.preventDefault();

      if (!this.submitButton || ProductFormGift.isAdding) return;
      if (this.submitButton.getAttribute('aria-disabled') === 'true') return;

      this.handleErrorMessage();

      this.submitButton.setAttribute('aria-disabled', true);
      this.submitButton.classList.add('loading');
      this.querySelector('.loading-overlay__spinner').classList.remove('hidden');

      const config = fetchConfig('javascript');
      config.headers['X-Requested-With'] = 'XMLHttpRequest';
      delete config.headers['Content-Type'];

      const formData = new FormData(this.form);
      if (this.cart) {
        formData.append(
          'sections',
          this.cart.getSectionsToRender().map((section) => section.id)
        );
        formData.append('sections_url', window.location.pathname);
        this.cart.setActiveElement(document.activeElement);
      }

      config.body = formData;

      const variantId = formData.get('id');
      const quantity = parseInt(formData.get('quantity')) || 1;
      const linesUpdateDeferred = this.createCartLinesUpdateEvent(variantId, quantity);

        ProductFormGift.isAdding = true;
        fetch(`${routes.cart_add_url}`, config)
          .then((response) => response.json())
          .then((response) => {
            if (response.status) {
              ProductFormGift.isAdding = false;
              publish(PUB_SUB_EVENTS.cartError, {
                source: 'product-form-gift',
                productVariantId: variantId,
                errors: response.errors || response.description,
                message: response.message,
              });
              this.handleErrorMessage(response.description);
              this.dispatchCartErrorEvent(response.description || response.message, 'INVALID');
              linesUpdateDeferred?.reject(new Error(response.description || response.message));

              const soldOutMessage = this.submitButton.querySelector('.sold-out-message');
              if (!soldOutMessage) return;
              this.submitButton.setAttribute('aria-disabled', true);
              this.submitButtonText.classList.add('hidden');
              soldOutMessage.classList.remove('hidden');
              this.error = true;
              return;
            } else if (!this.cart) {
              this.resolveCartLinesUpdate(linesUpdateDeferred);
              window.location = window.routes.cart_url;
              return;
            }

            this.resolveCartLinesUpdate(linesUpdateDeferred);

            const startMarker = CartPerformance.createStartingMarker('add:wait-for-subscribers');
            if (!this.error)
              publish(PUB_SUB_EVENTS.cartUpdate, {
                source: 'product-form-gift',
                productVariantId: variantId,
                cartData: response,
              }).then(() => {
                // The gift list has refreshed by now, so its buttons are up to date
                ProductFormGift.isAdding = false;
                CartPerformance.measureFromMarker('add:wait-for-subscribers', startMarker);
              });
            this.error = false;
            const quickAddModal = this.closest('quick-add-modal');
            if (quickAddModal) {
              document.body.addEventListener(
                'modalClosed',
                () => {
                  setTimeout(() => {
                    CartPerformance.measure("add:paint-updated-sections", () => {
                      this.cart.renderContents(response);
                    });
                  });
                },
                { once: true }
              );
              quickAddModal.hide(true);
            } else {
              CartPerformance.measure("add:paint-updated-sections", () => {
                this.cart.renderContents(response);
              });
            }
          })
          .catch((e) => {
            ProductFormGift.isAdding = false;
            console.error(e);
            this.dispatchCartErrorEvent(e.message || 'Network error', 'SERVICE_UNAVAILABLE');
            linesUpdateDeferred?.reject(e);
          })
          .finally(() => {
            this.submitButton.classList.remove('loading');
            if (this.cart && this.cart.classList.contains('is-empty')) this.cart.classList.remove('is-empty');
            if (!this.error) this.submitButton.removeAttribute('aria-disabled');
            this.querySelector('.loading__spinner, .loading-overlay__spinner').classList.add('hidden');

            CartPerformance.measureFromEvent("add:user-action", evt);
          });
    }

      handleErrorMessage(errorMessage = false) { // responsible for displaying human readable error message in the storefront
        if (this.hideErrors) return;

        this.errorMessageWrapper =
          this.errorMessageWrapper || this.querySelector('.product-form__error-message-wrapper');
        if (!this.errorMessageWrapper) return;
        this.errorMessage = this.errorMessage || this.errorMessageWrapper.querySelector('.product-form__error-message');

        this.errorMessageWrapper.toggleAttribute('hidden', !errorMessage);

        if (errorMessage) {
          this.errorMessage.textContent = errorMessage;
        }
      }

      toggleSubmitButton(disable = true, text) {
        if (disable) {
          this.submitButton.setAttribute('disabled', 'disabled');
          if (text) this.submitButtonText.textContent = text;
        } else {
          this.submitButton.removeAttribute('disabled');
          this.submitButtonText.textContent = window.variantStrings.addToCart;
        }
      }

      createCartLinesUpdateEvent(variantId, quantity) {
        const { CartLinesUpdateEvent } = window.StandardEvents || {};
        if (!CartLinesUpdateEvent) return null;

        const deferred = CartLinesUpdateEvent.createPromise();
        this.dispatchEvent(
          new CartLinesUpdateEvent({
            action: 'add',
            context: 'product',
            lines: [{ merchandiseId: variantId, quantity }],
            promise: deferred.promise,
          })
        );
        return deferred;
      }

      resolveCartLinesUpdate(deferred) {
        if (!deferred) return;
        const { CartLinesUpdateEvent } = window.StandardEvents || {};
        if (!CartLinesUpdateEvent) return;

        const pendingCartDataPromise = typeof CartItems !== 'undefined'
          ? CartItems.fetchCartData()
          : fetch(`${routes.cart_url}.json`).then((response) => response.json());

        pendingCartDataPromise
          .then((cart) => {
            if (!cart?.currency) return deferred.reject(new Error('Missing currency in cart response'));
            deferred.resolve({ cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart) });
          })
          .catch((e) => deferred.reject(e));
      }

      dispatchCartErrorEvent(message, code) {
        const { CartErrorEvent } = window.StandardEvents || {};
        if (!CartErrorEvent) return;
        this.dispatchEvent(new CartErrorEvent({ error: message, code }));
      }

  });

}