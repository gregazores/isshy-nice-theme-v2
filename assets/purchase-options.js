/**
 * PMD Beauty: one-time purchase or subscription on the product page.
 *
 * Puts the chosen selling plan in the product form (empty for a one-time purchase,
 * as Shopify asks) and its price in the Add to cart button. When the variant
 * changes, product-info.js redraws the rows and this picks the same plan again.
 *
 * Markup and texts: snippets/purchase-options.liquid (<purchase-options>).
 */
if (!customElements.get('purchase-options')) {
  customElements.define(
    'purchase-options',
    class PurchaseOptions extends HTMLElement {
      connectedCallback() {
        this.productInfo = this.closest('product-info');
        this.choice = this.selected?.value;
        this.addEventListener('change', this.onChange);
        this.unsubscribe = subscribe(PUB_SUB_EVENTS.variantChange, ({ data }) => {
          if (data.sectionId === this.productInfo?.sectionId) this.restore();
        });
        this.apply();
      }

      disconnectedCallback() {
        this.unsubscribe?.();
      }

      get selected() {
        return this.querySelector('input:checked');
      }

      onChange = ({ target }) => {
        if (target.matches('select')) this.showPlan(target);
        this.choice = this.selected?.value;
        this.apply();
      };

      // The rows are new: pick the shopper's plan again, if this variant has it
      restore() {
        const option = this.choice && this.querySelector(`option[value="${this.choice}"]`);
        const radio = this.querySelector(`input[value="${this.choice}"]`);
        if (option) {
          option.selected = true;
          this.showPlan(option.parentElement);
        } else if (radio) {
          radio.checked = true;
        }
        this.apply();
      }

      // Another plan in the select: its row takes the plan's price and terms, and is chosen
      showPlan(select) {
        const row = select.closest('.purchase-options__row');
        const option = select.selectedOptions[0];
        const { firstMoney, recurringMoney, description } = option.dataset;
        const radio = row.querySelector('input');

        radio.value = option.value;
        radio.dataset.firstMoney = firstMoney;
        radio.checked = true;
        row.querySelector('[data-first]').textContent = firstMoney;
        row.querySelector('[data-was]').hidden = !('cheaper' in option.dataset);
        row.querySelector('[data-description]').textContent = description;
        // Function replacements, so a "$" in a price is never read as a pattern
        row.querySelector('[data-terms]').textContent =
          firstMoney === recurringMoney
            ? this.dataset.textSame.replace('[price]', () => recurringMoney)
            : this.dataset.textFirstThen
                .replace('[first]', () => firstMoney)
                .replace('[recurring]', () => recurringMoney);
      }

      apply() {
        const radio = this.selected;

        this.productInfo?.querySelectorAll('form[action*="/cart/add"]').forEach((form) => {
          let input = form.querySelector('input[name="selling_plan"]');
          if (!input) {
            input = Object.assign(document.createElement('input'), { type: 'hidden', name: 'selling_plan' });
            form.append(input);
          }
          input.value = radio?.value ?? '';
          input.dispatchEvent(new Event('change', { bubbles: true }));
        });

        const price = this.productInfo?.querySelector('.product-form__button-price');
        if (price && radio) price.textContent = radio.dataset.firstMoney;
      }
    }
  );
}
