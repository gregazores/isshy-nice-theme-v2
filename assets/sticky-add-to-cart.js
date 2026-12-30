/**
 * PMD Beauty: the Add to cart bar at the bottom of the screen on phones.
 *
 * Shows once the main button has scrolled off the top, and copies that button:
 * its label, price, sold-out and loading state. Pressing it submits the same form.
 *
 * Markup: snippets/sticky-add-to-cart.liquid (<sticky-add-to-cart>).
 */
if (!customElements.get('sticky-add-to-cart')) {
  customElements.define(
    'sticky-add-to-cart',
    class StickyAddToCart extends HTMLElement {
      connectedCallback() {
        const productInfo = this.closest('product-info');
        this.main = productInfo?.querySelector('product-form [type="submit"]');
        // The "Choose options" pop-up reuses the product page, and has its own button in view
        if (!this.main || this.closest('quick-add-modal')) return this.remove();

        this.button = this.querySelector('button');

        // The watched area reaches far below the screen, so "out of it" only ever means "off the
        // top". Without that, a jump straight past the button would go unnoticed.
        this.viewObserver = new IntersectionObserver(
          (entries) => this.classList.toggle('is-visible', !entries.at(-1).isIntersecting),
          { rootMargin: '0px 0px 1000000px 0px' }
        );
        this.viewObserver.observe(this.main);

        this.mainObserver = new MutationObserver(() => this.copy());
        this.mainObserver.observe(this.main, {
          attributes: true,
          childList: true,
          characterData: true,
          subtree: true,
        });
        this.copy();

        this.unsubscribers = [
          subscribe(PUB_SUB_EVENTS.variantChange, ({ data }) => {
            if (data.sectionId === productInfo.sectionId) {
              this.querySelector('[data-variant]').textContent = data.variant.title;
            }
          }),
          // The error message is under the main button, so bring that into view
          subscribe(PUB_SUB_EVENTS.cartError, ({ source }) => {
            if (source === 'product-form' && this.classList.contains('is-visible')) {
              this.main.scrollIntoView({ block: 'center' });
            }
          }),
        ];
      }

      disconnectedCallback() {
        this.viewObserver?.disconnect();
        this.mainObserver?.disconnect();
        this.unsubscribers?.forEach((unsubscribe) => unsubscribe());
      }

      copy() {
        const price = this.main.querySelector('.product-form__button-price');
        const loading = this.main.classList.contains('loading');

        this.querySelector('[data-price]').textContent =
          price && !price.classList.contains('hidden') ? price.textContent : '';
        this.button.querySelector('span').textContent = this.main.querySelector('span').textContent.trim();
        this.button.disabled = this.main.disabled;
        this.button.classList.toggle('loading', loading);
        this.button.querySelector('.loading__spinner').classList.toggle('hidden', !loading);
      }
    }
  );
}
