/* IsshyNice dialog base: shared logic for every IsshyNice drawer and pop-up built on
   the browser's <dialog>. The browser already keeps focus inside, closes
   on Escape and dims the page (::backdrop). This class adds the rest:
   - opens from any [data-open] button inside the element
   - closes from [data-close] buttons or a click on the dimmed page
   - locks the page's scroll while open
   - puts focus back on the opening button if the browser didn't
   - removes its listeners when the element leaves the page
   Open and close animations stay in CSS (@starting-style, allow-discrete).

   Use: <my-panel> with a [data-open] button and one <dialog> inside, then
     class MyPanel extends IsshyNiceDialog {
       static closeMedia = '(min-width: 1200px)'; // optional
       connectedCallback() {
         super.connectedCallback();
         // own listeners: { signal: this.signal }
       }
       onOpen() {}           // after it opens
       onClose() {}          // after it closes
       onCancel(event) {}    // Escape; event.preventDefault() keeps it open
     }
   Loaded by layout/theme.liquid after global.js, before any component. */

class IsshyNiceDialog extends HTMLElement {
  // Closes the dialog when this media query starts to match (e.g. a
  // phone-only drawer when the window grows). null = never.
  static closeMedia = null;

  connectedCallback() {
    this.dialog = this.querySelector('dialog');
    if (!this.dialog) return;
    this.controller = new AbortController();
    this.signal = this.controller.signal;
    const { signal } = this;

    this.addEventListener('click', (event) => this.onClick(event), { signal });
    this.dialog.addEventListener('cancel', (event) => this.onCancel(event), { signal });
    this.dialog.addEventListener('close', () => this.handleClose(), { signal });

    const { closeMedia } = this.constructor;
    if (closeMedia) {
      window.matchMedia(closeMedia).addEventListener('change', (event) => event.matches && this.close(), { signal });
    }
  }

  disconnectedCallback() {
    if (!this.dialog) return;
    this.controller.abort();
    // Removed while open (theme editor redraw): don't leave the page locked
    if (this.dialog.open) IsshyNiceDialog.unlockPage();
  }

  onClick(event) {
    const opener = event.target.closest('[data-open]');
    if (opener) this.open(opener);
    // A click on the dimmed page lands on the dialog element itself
    else if (event.target.closest('[data-close]') || event.target === this.dialog) this.close();
  }

  open(opener = document.activeElement) {
    if (this.dialog.open) return;
    this.returnFocusTo = opener;
    this.dialog.showModal();
    document.body.classList.add('overflow-hidden');
    this.onOpen();
  }

  close() {
    if (this.dialog.open) this.dialog.close();
  }

  handleClose() {
    IsshyNiceDialog.unlockPage();
    // Browsers return focus to what had it before opening; older ones (and
    // Safari, which doesn't focus a clicked button) can leave it on the page
    const active = document.activeElement;
    if (!active || active === document.body) this.returnFocusTo?.focus();
    this.onClose();
  }

  // Hooks for subclasses
  onOpen() {}
  onClose() {}
  onCancel() {}

  static unlockPage() {
    document.body.classList.remove('overflow-hidden');
  }
}
