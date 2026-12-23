if (!customElements.get('product-form')) {
  customElements.define('product-form', class ProductForm extends HTMLElement {
    constructor() {
      super();

      console.log('greetings from product-isshy-nice-form.js')

      //this part of the script is for the faq to be displayed on top of the page
      //this happens when there is a scrollTo parameter in the URL
    
      this.queryString = window.location.search;
      if(this.queryString) {
        this.urlParams = new URLSearchParams(this.queryString);
        this.scrollTo = this.urlParams.get('scrollTo')
        if (this.urlParams.get('addSections')) {
          this.addSections = this.urlParams.get('addSections').split(",")
        }
        
        this.displayFAQ()
      }
      
      
      //these variables are for the sliding add to cart button at the header
      //this will only show in the product detail page(PDP). hence the inclusion of this.productInfoBtnClose in the if statement below
      //to this date of writing aug 2 when the sliding add to cart is clicked, the product form will have the position sticky
      //when the sliding add to cart button is clicked (it is the pink button at the top of the screen) and user will click the true add to cart button
      
      //now we will change that so whenever the sliding add to cart button is clicked product will automatically be added to cart
      //to need to click the true add to cart button in the product form again
      this.slidingAddToCartContainer = document.querySelector('.sliding-add-to-cart-container')
      this.productInfoBtnClose = document.querySelector('.product__info-wrapper-close-btn')
      if( this.slidingAddToCartContainer && this.productInfoBtnClose && !this.slidingAddToCartContainer.getAttribute("data-btn-function") ) {

        
        this.slidingAddToCartContainer.addEventListener('click', () => {
          if (this.form.requestSubmit) {
            this.form.requestSubmit();
          } else {
            this.form.submit();
          }
        })
          
      }
      
      //these variables too are for the sliding add to cart button at the header
      this.addToCartObserve = document.querySelector('.main-product-qty-and-btn')
      this.addToCartObserveBounds = {};
      this.elementCont = document.getElementById('distance-container2')
      if (this.addToCartObserve && this.addToCartObserveBounds ) {
        this.createObserver();
      }

      this.form = this.querySelector('form');
      if(this.form) {
        this.variantIdInput.disabled = false;
        this.form.addEventListener('submit', this.onSubmitHandler.bind(this));
      }

      this.cart = document.querySelector('cart-notification') || document.querySelector('cart-drawer');
      this.submitButton = this.querySelector('[type="submit"]');
      //this.submitButtonText = this.submitButton.querySelector('span');

      if (document.querySelector('cart-drawer') && this.submitButton) this.submitButton.setAttribute('aria-haspopup', 'dialog');

      this.hideErrors = this.dataset.hideErrors === 'true';
  
    }

    ///////////////////////////////////////////////////////////////////////////////START OF THE FUNCTIONS

    displayFAQ() {

        if(this.scrollTo) {
          this.faqElement = document.querySelector(`#${this.scrollTo}`).parentElement
          this.faqElement.classList.add('faq-grg-to-fixed')
          const faqCloseBtn = document.createElement("button");
          faqCloseBtn.innerHTML = 'x'
          faqCloseBtn.classList.add('faqCloseBtn')
          //faqCloseBtn.disabled = true;

          if(this.addSections) {
            this.faqElement.classList.add('faq-grg-to-fixed-more-sec')
            this.addSections.forEach(section => {
              const clonedSection = document.querySelector(`#${section}`).cloneNode(true);
              this.faqElement.appendChild(clonedSection);
            })
          }


          if(this.faqElement.querySelector('.reveal-more-btn')) {
            setTimeout( () => {
              this.faqElement.querySelector('.reveal-more-btn').click();
            }, 500)
          }


          this.faqElement.appendChild(faqCloseBtn)
          faqCloseBtn.addEventListener('click', ()=> {
            this.hideFAQModal(faqCloseBtn)

          })
        } else {
          return
        }
    }

    hideFAQModal(faqCloseBtn) {
      this.faqElement.classList.remove('faq-grg-to-fixed')

      if(this.addSections) {
        this.addSections.forEach(section => {
          this.faqElement.removeChild(this.faqElement.querySelector(`#${section}`));
        })
      }

      this.faqElement.scrollIntoView({behavior: 'smooth', block: 'center'})
      faqCloseBtn.style.display = 'none'
    }

    

    //this can also be an alternate if we cannot click the show more button with JS
    revealAccordionElement(accordionContainer) {
      let accordionWrapper = accordionContainer.querySelector('.pmd-faq__accordian-faq__box.scrollbar--thin')
      //const accordionElement = accordionContainer.querySelectorAll('product__accordion')
      accordionWrapper.childNodes.forEach(element => {
        //element.classList.remove('hide-class')
        element.classList.remove('hide-class')
      });

      accordionContainer.querySelector('.reveal-more-btn').classList.add('hide-class');
      accordionContainer.querySelector('.hide-more-btn').classList.remove('hide-class');
    }

  // universal function that can add and remove a class from an element start
    addClassFromListUniv(element, className) {
        element.classList.add(className)
    }

    removeClassFromListUniv(element, className) {
        element.classList.remove(className)
    }

    // universal function that can add and remove a class from an element end

    //create an observer for the add to cart button
    createObserver() {
      let observer = new IntersectionObserver((entries, observer) => {
        if(entries[0].isIntersecting && this.slidingAddToCartContainer) {
          this.slidingAddToCartContainer.classList.remove('show-sliding-cart')
        }

        if(!entries[0].isIntersecting && this.slidingAddToCartContainer) {
          this.slidingAddToCartContainer.classList.add('show-sliding-cart')
        }
      }, {rootMargin: "-150px 0px 0px 0px"});
      
      observer.observe(this.addToCartObserve);

    }

      onSubmitHandler(evt) {
        console.log('submitting from product-isshy-nice-form.js')
        evt.preventDefault();
        if (this.submitButton.getAttribute('aria-disabled') === 'true') return;

        this.handleErrorMessage();

        this.submitButton.setAttribute('aria-disabled', true);
        this.submitButton.classList.add('loading');
        const loading_spinner = this.querySelector('.loading__spinner') || this.querySelector('.loading-overlay__spinner')
        loading_spinner.classList.remove('hidden');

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

        fetch(`${routes.cart_add_url}`, config)
          .then((response) => response.json())
          .then((response) => {
            if (response.status) {
              publish(PUB_SUB_EVENTS.cartError, {
                source: 'product-form',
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
                source: 'product-form',
                productVariantId: variantId,
                cartData: response,
              }).then(() => {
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

    handleErrorMessage(errorMessage = false) {
      this.errorMessageWrapper = this.errorMessageWrapper || this.querySelector('.product-form__error-message-wrapper');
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

    get variantIdInput() {
      return this.form.querySelector('[name=id]');
    }


  });
}
