/**
 * IsshyNice: free gift (GWP) in the cart drawer.
 *
 * Adds the gift when the cart reaches the threshold, removes it when the cart
 * drops below, keeps one gift at quantity 1, and removes gifts from an ended
 * promotion on the next cart change. Making the gift free is the store owner's
 * discount function; this file only adds and removes the line.
 *
 * Markup, threshold and gift: snippets/cart-gift-progress.liquid (<cart-gift>).
 * Lock and error line: assets/cart-drawer.js (setGiftBusy, setGiftError).
 * Talks to the other cart scripts only through Dawn's cartUpdate event, and
 * publishes its own changes as source 'cart-gift'.
 */
class CartGift extends HTMLElement {
  // Shared by every instance: the drawer redraws this element on each change, so
  // per-instance timers and locks could add the gift twice (package rule 2)
  static timer = null;
  static running = false;
  static queued = false;
  static lastProgress = null;

  // Shared names: also in snippets/cart-gift-progress.liquid, snippets/cart-drawer.liquid,
  // assets/cart.js (isHiddenGift) and the discount function. Change them together.
  static GIFT_PROPERTY = 'Free gift';
  static GIFT_VALUE = 'Added by promotion';
  static BIRTHDAY_PROPERTY = 'Gift';
  static BIRTHDAY_VALUE = 'Birthday Gift';

  // A request that hangs would keep the drawer locked
  static TIMEOUT = 10000;

  connectedCallback() {
    this.threshold = Number(this.dataset.threshold);
    this.variantId = Number(this.dataset.variantId);
    this.isActive =
      this.dataset.active === 'true' &&
      this.threshold > 0 &&
      Number.isSafeInteger(this.variantId) &&
      this.variantId > 0;

    this.animateFill();

    // Stays subscribed when inactive, so gifts from an ended promotion are still removed.
    // PUB_SUB_EVENTS is a const, not a window property (package rule 15).
    if (typeof PUB_SUB_EVENTS !== 'undefined') {
      this.unsubscribe = subscribe(PUB_SUB_EVENTS.cartUpdate, this.onCartUpdate);
    }
  }

  disconnectedCallback() {
    // The shared timer is not cleared here: after an add to cart, this replaced
    // element may be the only one that heard the event (package rule 3)
    this.unsubscribe?.();
  }

  onCartUpdate = (event) => {
    if (event?.source === 'cart-gift') return;
    clearTimeout(CartGift.timer);
    CartGift.timer = setTimeout(() => this.syncGift(), 200);
  };

  // One sync at a time. A change that arrives mid-sync runs another pass afterwards,
  // and the drawer unlocks only after the last one.
  async syncGift() {
    if (CartGift.running) {
      CartGift.queued = true;
      return;
    }

    CartGift.running = true;
    let result = null;
    try {
      do {
        CartGift.queued = false;
        result = (await this.reconcile(await CartGift.fetchCart())) || result;
      } while (CartGift.queued);
    } catch (error) {
      console.error('Free gift update failed', error);
      result = 'error';
    } finally {
      CartGift.running = false;
      CartGift.drawer()?.setGiftBusy?.(null);
      CartGift.drawer()?.setGiftError?.(result === 'error');
      if (result) CartGift.announce(result);
    }
  }

  // Decides from the full cart, never from an add response (package rule 4)
  async reconcile(cart) {
    const qualifies = this.isActive && CartGift.qualifyingTotal(cart) >= this.threshold;

    const updates = {};
    let keeping = false;
    cart.items
      .filter((item) => CartGift.isGift(item))
      .forEach((item) => {
        // Exact ID match (package rule 11); one gift, quantity 1
        if (qualifies && !keeping && Number(item.variant_id) === this.variantId) {
          keeping = true;
          if (item.quantity !== 1) updates[item.key] = 1;
        } else {
          updates[item.key] = 0;
        }
      });

    const adding = qualifies && !keeping;
    const removing = Object.values(updates).includes(0);
    if (!adding && Object.keys(updates).length === 0) return null;

    const action = adding ? 'add' : removing ? 'remove' : 'update';
    CartGift.drawer()?.setGiftBusy?.(action);
    CartGift.drawer()?.setGiftError?.(false);
    CartGift.announce({ add: 'adding', remove: 'removing', update: 'updating' }[action]);

    let changed = false;
    try {
      if (Object.keys(updates).length > 0) {
        await CartGift.post(`${routes.cart_update_url}.js`, { updates });
        changed = true;
      }
      if (adding) {
        await CartGift.post(`${routes.cart_add_url}.js`, {
          items: [
            {
              id: this.variantId,
              quantity: 1,
              properties: { [CartGift.GIFT_PROPERTY]: CartGift.GIFT_VALUE },
            },
          ],
        });
        changed = true;
      }
    } finally {
      // Publish even if a later request failed, so the drawer shows the real cart
      if (changed) await CartGift.publishChange();
    }

    return { add: 'added', remove: 'removed', update: null }[action];
  }

  // Same rule as snippets/cart-gift-progress.liquid: every line except the two gifts,
  // after line discounts, minus order discounts (codes and automatic). Keep them in step.
  static qualifyingTotal(cart) {
    const lines = cart.items
      .filter((item) => !CartGift.isGift(item) && !CartGift.isBirthdayGift(item))
      .reduce((sum, item) => sum + item.final_line_price, 0);
    const orderDiscounts = (cart.cart_level_discount_applications || []).reduce(
      (sum, discount) => sum + Number(discount.total_allocated_amount || 0),
      0
    );
    return Math.max(0, lines - orderDiscounts);
  }

  static isGift(item) {
    return item.properties?.[CartGift.GIFT_PROPERTY] === CartGift.GIFT_VALUE;
  }

  static isBirthdayGift(item) {
    return item.properties?.[CartGift.BIRTHDAY_PROPERTY] === CartGift.BIRTHDAY_VALUE;
  }

  // Lets the drawer redraw before unlocking, but never waits more than 10 seconds
  static async publishChange() {
    const cartData = await CartGift.fetchCart().catch(() => null);
    await Promise.race([
      publish(PUB_SUB_EVENTS.cartUpdate, { source: 'cart-gift', cartData }),
      new Promise((resolve) => setTimeout(resolve, CartGift.TIMEOUT)),
    ]);
  }

  // Always a new request: a shared one could predate the latest change
  static async fetchCart() {
    const response = await fetch(`${routes.cart_url}.js`, { signal: CartGift.signal() });
    if (!response.ok) throw new Error(`Cart request failed (${response.status})`);
    return response.json();
  }

  static async post(url, body) {
    const response = await fetch(url, {
      ...fetchConfig(),
      body: JSON.stringify(body),
      signal: CartGift.signal(),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.description || data.message || `Request failed (${response.status})`);
    return data;
  }

  static signal() {
    return AbortSignal.timeout?.(CartGift.TIMEOUT);
  }

  static drawer() {
    return document.querySelector('cart-drawer');
  }

  // The status region sits outside the redrawn drawer (cart-drawer.liquid). Cleared
  // first, so the same message is read again.
  static announce(key) {
    const status = document.getElementById('CartDrawer-GiftStatus');
    const message = status?.dataset[key];
    if (!message) return;
    status.textContent = '';
    setTimeout(() => (status.textContent = message), 100);
  }

  // Each redraw prints the bar at its new value. Start it from the last value instead,
  // so the fill grows or shrinks (transition in isshynice-cart-drawer.css; instant under
  // reduced motion).
  animateFill() {
    const fill = this.querySelector('.cart-gift__fill');
    if (!fill) return;
    const target = fill.style.getPropertyValue('--gift-progress').trim();
    if (CartGift.lastProgress !== null && CartGift.lastProgress !== target) {
      fill.style.setProperty('--gift-progress', CartGift.lastProgress);
      fill.getBoundingClientRect(); // apply the old value before switching
      fill.style.setProperty('--gift-progress', target);
    }
    CartGift.lastProgress = target;
  }
}

if (!customElements.get('cart-gift')) customElements.define('cart-gift', CartGift);
