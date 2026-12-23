class GwpCartProgress extends HTMLElement {
  // Shared by every instance: the drawer recreates this element on each redraw,
  // so per-instance timers and locks would let two instances add the gift twice.
  static timer = null;
  static running = false;
  static queued = false;

  static GIFT_PROPERTY = 'Free gift';
  static GIFT_VALUE = 'Added by promotion';

  connectedCallback() {
    this.gwpThresholdCents = Number(this.dataset.thresholdCents);
    // Accepts a plain ID or a gid://shopify/ProductVariant/123 value
    this.gwpVariantID = Number((this.dataset.variantId ?? '').trim().split('/').pop());

    this.isActive =
      Number.isFinite(this.gwpThresholdCents) &&
      this.gwpThresholdCents > 0 &&
      Number.isSafeInteger(this.gwpVariantID) &&
      this.gwpVariantID > 0;

    // Stay subscribed when inactive, so gifts from an ended promotion are still removed
    if (!this.isActive) this.hidden = true;

    this.unsubscribe = subscribe(PUB_SUB_EVENTS.cartUpdate, this.onCartUpdate);
  }

  disconnectedCallback() {
    // Do not clear the shared timer here: after an add to cart, this replaced
    // instance may be the only one that received the event.
    this.unsubscribe?.();
  }

  onCartUpdate = (event) => {
    if (event.source === 'gwp-cart-progress') return;
    clearTimeout(GwpCartProgress.timer);
    GwpCartProgress.timer = setTimeout(() => this.syncGift(), 200);
  };

  // Runs one sync at a time. A change that arrives mid-sync triggers another pass.
  async syncGift() {
    if (GwpCartProgress.running) {
      GwpCartProgress.queued = true;
      return;
    }

    GwpCartProgress.running = true;
    let result = null;
    try {
      do {
        GwpCartProgress.queued = false;
        result = (await this.reconcileGift(await this.fetchCart())) || result;
      } while (GwpCartProgress.queued);
    } catch (e) {
      console.error('GWP sync failed', e);
      result = 'error';
    } finally {
      GwpCartProgress.running = false;
      // Unlock only after every pass, so the drawer is never usable halfway through
      GwpCartProgress.setBusy(null);
      if (result) GwpCartProgress.announce(result);
    }
  }

  // The drawer and the status line live outside the redrawn HTML, so they survive redraws
  static setBusy(action) {
    document.querySelector('cart-drawer')?.setGiftBusy?.(action);
  }

  static announce(key) {
    const status = document.getElementById('CartDrawer-GiftStatus');
    if (!status || !status.dataset[key]) return;
    // Clear first, so the same message is announced again
    status.textContent = '';
    setTimeout(() => (status.textContent = status.dataset[key]), 100);
  }

  async reconcileGift(cart) {
    const giftLines = cart.items.filter((item) => this.isGiftLine(item));
    const giftTotal = giftLines.reduce((sum, item) => sum + item.final_line_price, 0);
    // The gift's own price must never count toward the threshold
    const qualifies = this.isActive && cart.total_price - giftTotal >= this.gwpThresholdCents;

    const updates = {};
    let hasCurrentGift = false;

    giftLines.forEach((item) => {
      const keep = qualifies && !hasCurrentGift && Number(item.variant_id) === this.gwpVariantID;
      if (!keep) {
        updates[item.key] = 0;
        return;
      }
      hasCurrentGift = true;
      if (item.quantity !== 1) updates[item.key] = 1;
    });

    const adding = qualifies && !hasCurrentGift;
    const removing = Object.values(updates).includes(0);
    if (!adding && Object.keys(updates).length === 0) return null;

    const action = adding ? 'add' : removing ? 'remove' : 'update';
    GwpCartProgress.setBusy(action);
    GwpCartProgress.announce({ add: 'adding', remove: 'removing', update: 'updating' }[action]);

    let changed = false;
    try {
      if (Object.keys(updates).length > 0) {
        await this.post(routes.cart_update_url, { updates });
        changed = true;
      }

      if (adding) {
        await this.post(routes.cart_add_url, {
          id: this.gwpVariantID,
          quantity: 1,
          properties: { [GwpCartProgress.GIFT_PROPERTY]: GwpCartProgress.GIFT_VALUE },
        });
        changed = true;
      }
    } finally {
      // Publish even if the second request failed, so the drawer matches the cart
      if (changed) {
        // Wait for the drawer to redraw, but never keep it locked for more than 10 seconds
        await Promise.race([
          publish(PUB_SUB_EVENTS.cartUpdate, {
            source: 'gwp-cart-progress',
            cartData: await this.fetchCart(),
          }),
          new Promise((resolve) => setTimeout(resolve, 10000)),
        ]);
      }
    }

    return { add: 'added', remove: 'removed', update: null }[action];
  }

  // A request that hangs would keep the drawer locked, so give up after 10 seconds
  static timeout() {
    return AbortSignal.timeout?.(10000);
  }

  isGiftLine(item) {
    return item.properties?.[GwpCartProgress.GIFT_PROPERTY] === GwpCartProgress.GIFT_VALUE;
  }

  // Always a fresh request: a shared pending one could predate the latest change
  async fetchCart() {
    const response = await fetch(`${routes.cart_url}.json`, { signal: GwpCartProgress.timeout() });
    if (!response.ok) throw new Error(`Cart fetch failed (${response.status})`);
    return response.json();
  }

  async post(url, data) {
    const response = await fetch(url, { ...fetchConfig(), body: JSON.stringify(data), signal: GwpCartProgress.timeout() });
    const result = await response.json();
    if (!response.ok || result.errors) {
      throw new Error(result.description || result.message || `Request failed (${response.status})`);
    }
    return result;
  }
}

if (!customElements.get('gwp-cart-progress')) {
  customElements.define('gwp-cart-progress', GwpCartProgress);
}
