/*
 * IsshyNice cart discount code (snippets/cart-drawer.liquid, inside .cart-drawer__footer).
 * Applies or removes discount codes with Shopify's cart API, then publishes
 * Dawn's cartUpdate so the drawer refreshes itself (it never calls the drawer).
 * The element is redrawn on every refresh, so the message and focus to restore
 * are kept in static fields and picked up by the new element.
 * Messages come from data attributes (locales/en.default.json, sections.cart.discount).
 * Scope: only codes a shopper types in (cart discount_codes). Gift discounts are
 * automatic, from the store's own Discount Function app, and never touched here.
 */
class CartDiscount extends HTMLElement {
  static pending = null; // { message, isError, focus }

  connectedCallback() {
    this.form = this.querySelector('.cart-discount__form');
    this.input = this.querySelector('.field__input');
    this.button = this.form.querySelector('button[type="submit"]');
    this.message = this.querySelector('.cart-discount__message');
    this.status = document.getElementById('CartDrawer-DiscountStatus');

    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.apply(this.input.value.trim());
    });
    this.addEventListener('click', (event) => {
      const remove = event.target.closest('.cart-discount__remove');
      if (remove) this.remove(remove.dataset.code);
    });

    this.hidden = false;

    // Message and focus carried over from the element this one replaced
    if (CartDiscount.pending) {
      const { message, isError, focus } = CartDiscount.pending;
      CartDiscount.pending = null;
      this.show(message, isError, false);
      if (focus) this.input.focus();
    }
  }

  text(key, code = '') {
    return (this.dataset[key] || '').replace('[code]', code);
  }

  // Visible message under the field; the announcement goes to a status region
  // outside the redrawn footer, so it is read once.
  show(message, isError, announce = true) {
    this.message.textContent = message;
    this.message.classList.toggle('cart-discount__message--error', isError);
    // An empty aria-invalid means "false", so set the word or remove it
    if (isError) this.input.setAttribute('aria-invalid', 'true');
    else this.input.removeAttribute('aria-invalid');
    if (announce && this.status) this.status.textContent = message;
  }

  async apply(code) {
    if (!code) {
      this.show(this.text('empty'), true);
      this.input.focus();
      return;
    }
    const current = await this.currentCodes();
    if (current === null) return;
    if (current.some((c) => c.toLowerCase() === code.toLowerCase())) {
      this.show(this.text('applied', code), false);
      return;
    }
    const cart = await this.save([...current, code]);
    if (!cart) return;

    const result = cart.discount_codes.find((c) => c.code.toLowerCase() === code.toLowerCase());
    if (result && result.applicable) {
      this.finish(cart, this.text('applied', result.code), false);
    } else {
      // Not usable on this cart: take it off again so the cart matches what's shown
      const cleaned = await this.save(current);
      this.finish(cleaned || cart, this.text('notApplicable', code), true);
    }
  }

  async remove(code) {
    const current = await this.currentCodes();
    if (current === null) return;
    const cart = await this.save(current.filter((c) => c.toLowerCase() !== code.toLowerCase()));
    if (cart) this.finish(cart, this.text('removed', code), false);
  }

  async currentCodes() {
    try {
      const response = await fetch(`${routes.cart_url}.js`);
      const cart = await response.json();
      return (cart.discount_codes || []).map((c) => c.code);
    } catch (e) {
      console.error(e);
      this.show(this.text('error'), true);
      return null;
    }
  }

  async save(codes) {
    this.setBusy(true);
    try {
      const response = await fetch(`${routes.cart_update_url}.js`, {
        ...fetchConfig(),
        body: JSON.stringify({ discount: codes.join(',') }),
      });
      if (!response.ok) throw new Error(`Discount update failed: ${response.status}`);
      return await response.json();
    } catch (e) {
      console.error(e);
      this.show(this.text('error'), true);
      return null;
    } finally {
      this.setBusy(false);
    }
  }

  // Announce now, keep the message for the redrawn element, then let the drawer refresh
  finish(cart, message, isError) {
    this.show(message, isError);
    CartDiscount.pending = { message, isError, focus: this.contains(document.activeElement) };
    publish(PUB_SUB_EVENTS.cartUpdate, { source: 'cart-discount', cartData: cart });
  }

  setBusy(busy) {
    this.button.toggleAttribute('aria-disabled', busy);
    this.button.classList.toggle('loading', busy);
    this.input.readOnly = busy;
  }
}

if (!customElements.get('cart-discount')) customElements.define('cart-discount', CartDiscount);
