/* <isshynice-copy-link>: copies a web address when its button is pressed.
   Markup: a [data-copy] button and an empty [data-copy-status] element with
   role="status" anywhere inside. Attributes on the element:
   data-url     the address to copy
   data-copied  message once copied
   data-failed  message when the browser refuses
   While the success message shows, the element has the class is-copied. */
if (!customElements.get('isshynice-copy-link')) {
  customElements.define(
    'isshynice-copy-link',
    class IsshyNiceCopyLink extends HTMLElement {
      connectedCallback() {
        this.button = this.querySelector('[data-copy]');
        this.status = this.querySelector('[data-copy-status]');
        this.onClick = this.copy.bind(this);
        this.button?.addEventListener('click', this.onClick);
      }

      disconnectedCallback() {
        this.button?.removeEventListener('click', this.onClick);
        this.reset();
      }

      async copy() {
        // Emptied first, so a second press is announced again
        this.reset();
        try {
          await navigator.clipboard.writeText(this.dataset.url);
          this.classList.add('is-copied');
          this.status.textContent = this.dataset.copied;
          this.timer = setTimeout(() => this.reset(), 4000);
        } catch (error) {
          // Stays until the next press: the shopper has to act on it
          this.status.textContent = this.dataset.failed;
        }
      }

      reset() {
        clearTimeout(this.timer);
        this.classList.remove('is-copied');
        if (this.status) this.status.textContent = '';
      }
    }
  );
}
