class CartUpsellItem extends HTMLElement {
  constructor() {
    super();
    this.onClick = this.onClick.bind(this);
    this.onPlanChange = this.onPlanChange.bind(this);
  }

  connectedCallback() {
    this.addEventListener('click', this.onClick);
    this.addEventListener('change', this.onPlanChange);
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.onClick);
    this.removeEventListener('change', this.onPlanChange);
  }

  // Show the prices of the plan that will actually be added
  onPlanChange(event) {
    if (!event.target.matches('.cart-upsell-item-action-select')) return;
    const { firstPrice, recurringPrice } = event.target.selectedOptions[0].dataset;
    this.querySelectorAll('[data-upsell-first-price]').forEach((el) => (el.textContent = firstPrice));
    this.querySelectorAll('[data-upsell-recurring-price]').forEach((el) => (el.textContent = recurringPrice));
  }

  onClick(event) {
    const button = event.target.closest('.cart-upsell-item-action-button');
    if (!button || !this.contains(button)) return;

    const variantId = button.dataset.variantId;
    // Upsells are subscription-only, so never add one without a plan
    const sellingPlanId = this.querySelector('.cart-upsell-item-action-select')?.value;
    if (!variantId || !sellingPlanId) return;

    this.addToCart(button, variantId, sellingPlanId);
  }

  setLoading(button, isLoading) {
    button.disabled = isLoading;
    button.querySelector('.loading__spinner')?.classList.toggle('hidden', !isLoading);
    button.querySelector('.text-content')?.classList.toggle('hidden', isLoading);
  }

  async addToCart(button, variantId, sellingPlanId) {
    this.setLoading(button, true);

    try {
      const response = await fetch(routes.cart_add_url, {
        ...fetchConfig(),
        body: JSON.stringify({
          items: [{ id: Number(variantId), quantity: 1, selling_plan: Number(sellingPlanId) }],
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.description || result.message || 'Cart add failed');

      // No cartData: /cart/add returns only the added items, not the full cart.
      // Wait for the drawer to redraw before releasing the button.
      await publish(PUB_SUB_EVENTS.cartUpdate, { source: 'cart-upsell-item' });
    } catch (error) {
      console.error('Upsell add error', error);
    } finally {
      this.setLoading(button, false);
    }
  }
}

if (!customElements.get('cart-upsell-item')) {
  customElements.define('cart-upsell-item', CartUpsellItem);
}
