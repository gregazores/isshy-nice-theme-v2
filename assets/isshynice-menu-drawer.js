/* Mobile menu drawer (below 1200px), shared by both headers. Markup:
   snippets/isshynice-menu-drawer.liquid. Styles: isshynice-menu-drawer.css.
   Opening, closing, the page lock and focus return come from IsshyNiceDialog
   (isshynice-dialog.js). This adds the level-2 panels: a mega menu item slides
   in its own panel over level 1; "Back to menu" or Escape returns to
   level 1 first. */

if (!customElements.get('isshynice-menu-drawer')) {
  class IsshyNiceMenuDrawer extends IsshyNiceDialog {
    // The drawer is for small screens only: close it if the window grows
    static closeMedia = '(min-width: 1200px)';

    connectedCallback() {
      super.connectedCallback();
      this.main = this.querySelector('.isshynice-drawer__panel--main');
    }

    onClick(event) {
      const panelButton = event.target.closest('[data-panel]');
      if (panelButton) this.showPanel(panelButton);
      else if (event.target.closest('[data-back]')) this.hidePanel();
      else super.onClick(event);
    }

    // Always open at level 1, before the browser picks what to focus
    open(opener) {
      if (!this.dialog.open) this.reset();
      super.open(opener);
    }

    // Escape on a level-2 panel goes back to level 1 instead of closing
    onCancel(event) {
      if (!this.trigger) return;
      event.preventDefault();
      this.hidePanel();
    }

    showPanel(button) {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      if (!panel) return;
      this.trigger = button;
      this.panel = panel;
      button.setAttribute('aria-expanded', 'true');
      panel.inert = false;
      panel.classList.add('is-open');
      this.main.inert = true;
      // preventScroll: the panel is still sliding in, and a normal focus
      // would scroll the menu sideways to reach it
      panel.querySelector('[data-back]').focus({ preventScroll: true });
    }

    hidePanel() {
      if (!this.trigger) return;
      const button = this.trigger;
      this.reset();
      button.focus({ preventScroll: true });
    }

    // Back to level 1 with no panel open
    reset() {
      this.trigger?.setAttribute('aria-expanded', 'false');
      if (this.panel) {
        this.panel.classList.remove('is-open');
        this.panel.inert = true;
      }
      this.main.inert = false;
      this.trigger = null;
      this.panel = null;
    }
  }

  customElements.define('isshynice-menu-drawer', IsshyNiceMenuDrawer);
}
