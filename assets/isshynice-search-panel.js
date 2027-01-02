/* Search panel, shared by both headers. Markup:
   snippets/isshynice-search-panel.liquid. Styles: isshynice-search-panel.css.
   Live results: sections/isshynice-predictive-search.liquid.
   Opening, closing, the page lock and focus return come from IsshyNiceDialog
   (isshynice-dialog.js). This adds: opening under the header bar
   (--isshynice-search-top), live results after a pause (cached per term), the
   clear button, the down arrow from the field to the first link, and no
   empty searches. */

if (!customElements.get('isshynice-search-panel')) {
  class IsshyNiceSearchPanel extends IsshyNiceDialog {
    static DELAY = 200;

    connectedCallback() {
      super.connectedCallback();
      this.input = this.querySelector('input[type="search"]');
      this.clear = this.querySelector('[data-clear]');
      this.defaults = this.querySelector('[data-default]');
      this.results = this.querySelector('[data-results]');
      this.status = this.querySelector('[data-status]');
      this.live = this.dataset.live === 'true';
      this.cache = new Map();
      const { signal } = this;

      this.input.addEventListener('input', () => this.onInput(), { signal });

      // Down arrow from the field goes to the first link below it
      this.input.addEventListener(
        'keydown',
        (event) => {
          if (event.key !== 'ArrowDown') return;
          const first = [...this.dialog.querySelectorAll('.isshynice-search__group a')].find(
            (link) => link.offsetParent !== null
          );
          if (!first) return;
          event.preventDefault();
          first.focus();
        },
        { signal }
      );

      // An empty search would open the search page with nothing on it
      this.input.form.addEventListener(
        'submit',
        (event) => {
          if (!this.query()) event.preventDefault();
        },
        { signal }
      );

      window.addEventListener('resize', () => this.dialog.open && this.place(), { signal });
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      this.fetchController?.abort();
      clearTimeout(this.timer);
    }

    onClick(event) {
      if (event.target.closest('[data-clear]')) this.clearSearch();
      else super.onClick(event);
    }

    // Placed before it opens, so it never shows in the wrong spot
    open(opener) {
      if (this.dialog.open) return;
      this.place();
      super.open(opener);
    }

    onOpen() {
      this.input.focus();
      if (this.query()) this.search(this.query());
    }

    query() {
      return this.input.value.trim();
    }

    // The panel starts at the bottom of the header bar, wherever it is
    place() {
      const bar = this.closest('.header-wrapper') || this;
      const top = Math.max(0, Math.round(bar.getBoundingClientRect().bottom));
      this.dialog.style.setProperty('--isshynice-search-top', `${top}px`);
    }

    onInput() {
      this.clear.hidden = !this.input.value;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.search(this.query()), IsshyNiceSearchPanel.DELAY);
    }

    clearSearch() {
      this.input.value = '';
      this.clear.hidden = true;
      this.search('');
      this.input.focus();
    }

    async search(term) {
      this.fetchController?.abort();
      if (!this.live || !term) return this.showDefault();

      const key = term.toLowerCase();
      if (this.cache.has(key)) return this.render(this.cache.get(key));

      this.fetchController = new AbortController();
      const params = new URLSearchParams({
        q: term,
        section_id: 'isshynice-predictive-search',
        'resources[type]': 'product,query,collection',
        'resources[limit]': '8',
        'resources[limit_scope]': 'each',
        'resources[options][prefix]': 'last',
      });

      this.setAttribute('loading', '');
      try {
        const response = await fetch(`${window.routes.predictive_search_url}?${params}`, {
          signal: this.fetchController.signal,
        });
        if (!response.ok) throw new Error(response.status);
        const html = await response.text();
        const markup =
          new DOMParser().parseFromString(html, 'text/html').querySelector('.isshynice-search__results')?.outerHTML ?? '';
        this.cache.set(key, markup);
        this.render(markup);
      } catch (error) {
        // A newer search replaced this one; otherwise keep the products shown
        if (error.name === 'AbortError') return;
        this.showDefault();
      }
      this.removeAttribute('loading');
    }

    render(markup) {
      this.removeAttribute('loading');
      this.results.innerHTML = markup;
      this.results.hidden = false;
      this.defaults.hidden = true;
      this.status.textContent = this.results.querySelector('[data-count]')?.textContent.trim() ?? '';
    }

    showDefault() {
      this.removeAttribute('loading');
      this.results.hidden = true;
      this.results.innerHTML = '';
      this.defaults.hidden = false;
      this.status.textContent = '';
    }
  }

  customElements.define('isshynice-search-panel', IsshyNiceSearchPanel);
}
