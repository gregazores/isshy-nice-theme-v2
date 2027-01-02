/* <isshynice-toc>: "In this article" (snippets/isshynice-toc.liquid).
   Below 1200px the button opens and closes the list. From 1200px the link of
   the part being read has aria-current="true": the last heading that passed a
   line just under the header. An observer watches that line, so nothing runs
   while the page scrolls between headings.
   Other lists of links to parts of a page can extend window.IsshyNiceToc: isOn()
   says when to mark, showMarked() keeps the marked link in view, and the
   button is optional. <isshynice-tab-bar> does. */
if (!customElements.get('isshynice-toc')) {
  class IsshyNiceToc extends HTMLElement {
    connectedCallback() {
      this.toggle = this.querySelector('button');
      this.controller = new AbortController();
      const { signal } = this.controller;

      this.toggle?.addEventListener('click', () => this.setOpen(this.toggle.getAttribute('aria-expanded') !== 'true'), { signal });

      this.desktop = window.matchMedia('(min-width: 1200px)');
      this.desktop.addEventListener('change', () => this.watch(), { signal });
      // The line depends on the window's height
      window.addEventListener('resize', () => this.watch(), { signal });
      this.refresh();
    }

    disconnectedCallback() {
      this.controller.abort();
      this.observer?.disconnect();
    }

    // The links whose heading is on the page
    refresh() {
      this.links = [...this.querySelectorAll('a[href^="#"]')].filter((link) => this.headingOf(link));
      this.watch();
    }

    headingOf(link) {
      return document.getElementById(decodeURIComponent(link.hash.slice(1)));
    }

    setOpen(open) {
      this.toggle.setAttribute('aria-expanded', String(open));
    }

    isOn() {
      return this.desktop.matches;
    }

    watch() {
      this.observer?.disconnect();
      if (!this.isOn()) {
        this.mark(null);
        return;
      }
      // Where a heading stops after a jump (scroll-padding in isshynice-header.css), and a little lower
      const styles = getComputedStyle(document.documentElement);
      this.line = Math.round((parseFloat(styles.scrollPaddingTop) || 0) + window.innerHeight * 0.1);
      // Everything above the line counts, however far up, so a jump past several
      // headings is noticed too
      this.observer = new IntersectionObserver(() => this.update(), {
        root: document,
        rootMargin: `1000000px 0px -${Math.max(0, window.innerHeight - this.line)}px 0px`,
      });
      this.links.forEach((link) => this.observer.observe(this.headingOf(link)));
    }

    update() {
      const passed = this.links.filter((link) => this.headingOf(link).getBoundingClientRect().top <= this.line);
      this.mark(passed.at(-1) ?? null);
    }

    mark(current) {
      this.links.forEach((link) => {
        if (link === current) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
      this.showMarked(current);
    }

    // A list taller than the window scrolls by itself: keep the marked link in view
    showMarked(current) {
      if (current && this.scrollHeight > this.clientHeight) {
        const box = this.getBoundingClientRect();
        const item = current.getBoundingClientRect();
        if (item.top < box.top || item.bottom > box.bottom) {
          this.scrollTop += item.top - box.top - (box.height - item.height) / 2;
        }
      }
    }
  }

  window.IsshyNiceToc = IsshyNiceToc;
  customElements.define('isshynice-toc', IsshyNiceToc);
}
