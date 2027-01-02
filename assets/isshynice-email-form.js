/* <isshynice-email-form>: email sign-up (snippets/isshynice-email-form.liquid).
   Shows a mistake in the address under the field and goes back to it. A right
   address is sent by Shopify's own form, which loads the page again; the
   result then gets the focus, so it is seen and read out. */
if (!customElements.get('isshynice-email-form')) {
  customElements.define(
    'isshynice-email-form',
    class IsshyNiceEmailForm extends HTMLElement {
      connectedCallback() {
        this.form = this.querySelector('form');
        this.input = this.querySelector('input[type="email"]');
        this.error = this.querySelector('[data-error]');
        this.controller = new AbortController();
        const { signal } = this.controller;

        const result = this.querySelector('[data-success]') ?? this.querySelector('[aria-invalid="true"]');
        if (result && !window.Shopify?.designMode) {
          // The browser's jump to the form, while the page loads, drops the focus
          if (document.readyState === 'complete') result.focus();
          else window.addEventListener('load', () => result.focus(), { signal, once: true });
        }
        if (!this.input) return;

        this.form.noValidate = true; // our message instead of the browser's
        // Before the form's own listeners: Shopify's spam check would send it anyway
        this.addEventListener('submit', (event) => this.onSubmit(event), { signal, capture: true });
        this.input.addEventListener('input', () => this.input.validity.valid && this.setError(''), { signal });
      }

      disconnectedCallback() {
        this.controller.abort();
      }

      onSubmit(event) {
        if (this.input.validity.valid) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        this.setError(this.dataset.invalid);
        this.input.focus();
      }

      setError(message) {
        this.error.hidden = !message;
        this.error.querySelector('[data-error-text]').textContent = message;
        if (message) this.input.setAttribute('aria-invalid', 'true');
        else this.input.removeAttribute('aria-invalid');
      }
    }
  );
}
