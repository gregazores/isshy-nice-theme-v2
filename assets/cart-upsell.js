/**
 * PMD Beauty: upsells in the cart drawer.
 *
 * Changing a delivery frequency updates that product's prices; "Add" adds the
 * product on the chosen selling plan, then the drawer redraws (the product leaves
 * the list), focus moves to its new cart line and a status message is read.
 *
 * Markup and texts: snippets/cart-upsells.liquid (<cart-upsells>).
 * Status region: #CartDrawer-UpsellStatus in snippets/cart-drawer.liquid.
 * Talks to the other cart scripts only through Dawn's cartUpdate event, as source
 * 'cart-upsell', so the gift script and the drawer react as to any other add.
 */
class CartUpsells extends HTMLElement {
  // Shared: the drawer redraws this element after every change
  static busy = false;

  // A request that hangs would leave the button spinning
  static TIMEOUT = 10000;

  connectedCallback() {
    // Removed with the element on redraw, so nothing to clean up
    this.addEventListener('change', this.onPlanChange);
    this.addEventListener('click', this.onAddClick);
  }

  // Fills a locale template stored on <cart-upsells>. A function replacement, so a
  // "$" in a price is never read as a pattern.
  text(name, values) {
    return Object.entries(values).reduce(
      (message, [key, value]) => message.replaceAll(`[${key}]`, () => value),
      this.dataset[name] || ''
    );
  }

  onPlanChange = (event) => {
    const select = event.target.closest('[data-upsell-plan]');
    if (!select) return;
    // <cart-drawer-items> reads every change inside it as a quantity change
    event.stopPropagation();

    const item = select.closest('.cart-upsell');
    const option = select.selectedOptions[0];
    if (!item || !option) return;

    const first = Number(option.dataset.first);
    const recurring = Number(option.dataset.recurring);
    const { firstMoney, recurringMoney } = option.dataset;

    item.querySelector('[data-upsell-first]').textContent = firstMoney;
    item.querySelector('[data-upsell-terms]').textContent =
      first === recurring
        ? this.text('textSame', { price: recurringMoney })
        : this.text('textFirstThen', { first: firstMoney, recurring: recurringMoney });
    item.querySelector('.cart-upsell__was').hidden = !(Number(item.dataset.wasPrice) > first);
    item.querySelector('.cart-upsell__add').dataset.sellingPlan = select.value;
  };

  onAddClick = async (event) => {
    const button = event.target.closest('.cart-upsell__add');
    if (!button || CartUpsells.busy) return;

    const item = button.closest('.cart-upsell');
    const error = item?.querySelector('.cart-upsell__error');
    const variantId = Number(button.dataset.variantId);
    const sellingPlan = Number(button.dataset.sellingPlan);
    const product = button.dataset.productTitle;

    CartUpsells.busy = true;
    CartUpsells.setLoading(button, true);
    if (error) error.textContent = '';
    const linesUpdate = this.createCartLinesUpdateEvent(variantId);

    let added = false;
    try {
      const cartData = await CartUpsells.post(`${routes.cart_add_url}.js`, {
        items: [{ id: variantId, quantity: 1, selling_plan: sellingPlan }],
      });
      added = true;
      CartUpsells.resolveCartLinesUpdate(linesUpdate);
      // Waits for the drawer to redraw, but never more than 10 seconds
      await Promise.race([
        publish(PUB_SUB_EVENTS.cartUpdate, { source: 'cart-upsell', productVariantId: variantId, cartData }),
        new Promise((resolve) => setTimeout(resolve, CartUpsells.TIMEOUT)),
      ]);
    } catch (e) {
      console.error('Upsell add failed', e);
      if (!added) linesUpdate?.reject(e);
    } finally {
      CartUpsells.busy = false;
    }

    if (added) {
      CartUpsells.focusLine(variantId);
      CartUpsells.announce(this.text('textAdded', { product }));
    } else {
      // Nothing was redrawn, so this button is still on the page
      CartUpsells.setLoading(button, false);
      if (error) error.textContent = this.text('textError', { product });
    }
  };

  // Same busy look as Dawn's product form: spinner in, label out, clicks ignored
  static setLoading(button, on) {
    button.classList.toggle('loading', on);
    if (on) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');
    button.querySelector('.loading__spinner')?.classList.toggle('hidden', !on);
  }

  // The new line's name link: found by variant ID, since line numbers shift
  static focusLine(variantId) {
    const drawer = document.getElementById('CartDrawer');
    const input = drawer?.querySelector(`[data-quantity-variant-id="${variantId}"]`);
    const name = input?.closest('.cart-item')?.querySelector('.cart-item__name');
    if (name) trapFocus(drawer, name);
    else if (drawer) trapFocus(drawer, drawer.querySelector('.drawer__inner'));
  }

  // The status region sits outside the redrawn drawer. Cleared first, so the same
  // message is read again.
  static announce(message) {
    const status = document.getElementById('CartDrawer-UpsellStatus');
    if (!status || !message) return;
    status.textContent = '';
    setTimeout(() => (status.textContent = message), 100);
  }

  static async post(url, body) {
    const response = await fetch(url, {
      ...fetchConfig(),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout?.(CartUpsells.TIMEOUT),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.description || data.message || `Request failed (${response.status})`);
    return data;
  }

  // Shopify's standard cart event, as Dawn's product form sends it, so store
  // analytics count upsell adds like any other add
  createCartLinesUpdateEvent(variantId) {
    const { CartLinesUpdateEvent } = window.StandardEvents || {};
    if (!CartLinesUpdateEvent) return null;
    const deferred = CartLinesUpdateEvent.createPromise();
    this.dispatchEvent(
      new CartLinesUpdateEvent({
        action: 'add',
        context: 'cart',
        lines: [{ merchandiseId: variantId, quantity: 1 }],
        promise: deferred.promise,
      })
    );
    return deferred;
  }

  static resolveCartLinesUpdate(deferred) {
    const { CartLinesUpdateEvent } = window.StandardEvents || {};
    if (!deferred || !CartLinesUpdateEvent) return;
    CartItems.fetchCartData()
      .then((cart) => {
        if (!cart?.currency) return deferred.reject(new Error('Missing currency in cart response'));
        deferred.resolve({ cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart) });
      })
      .catch((e) => deferred.reject(e));
  }
}

if (!customElements.get('cart-upsells')) customElements.define('cart-upsells', CartUpsells);
