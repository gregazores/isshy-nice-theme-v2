/* IsshyNice count-up: a figure that counts up from 0 once, when it scrolls into
   view (brand guide §10, Clinical stats).

   Use:
     <isshynice-count-up>87%</isshynice-count-up>
   The text around the number stays ("$1,200", "12 weeks"). Text without a
   number, or with more than one ("24/7"), is left alone. So is a figure that
   is already in view when the page loads, and everything under reduced
   motion. Screen readers always get the final text. Without the script the
   figure is simply there. Load with defer from the section that renders it;
   loading it twice is safe. */

if (!customElements.get('isshynice-count-up')) {
  customElements.define(
    'isshynice-count-up',
    class IsshyNiceCountUp extends HTMLElement {
      connectedCallback() {
        if (this.visual || isshynicePrefersReducedMotion()) return;
        this.text = this.textContent.trim();
        const numbers = this.text.match(/\d+(?:,\d{3})*(?:\.\d+)?/g) || [];
        if (numbers.length !== 1) return;
        [this.number] = numbers;

        let first = true;
        this.observer = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) {
            this.observer.disconnect();
            if (!first) this.count();
          } else if (first) {
            this.prepare();
          }
          first = false;
        });
        this.observer.observe(this);
      }

      disconnectedCallback() {
        this.observer?.disconnect();
        cancelAnimationFrame(this.frame);
        if (this.visual) this.visual.textContent = this.text;
      }

      // One copy to look at, one for screen readers
      prepare() {
        this.visual = document.createElement('span');
        this.visual.setAttribute('aria-hidden', 'true');
        const spoken = document.createElement('span');
        spoken.className = 'visually-hidden';
        spoken.textContent = this.text;
        this.replaceChildren(this.visual, spoken);
        this.show(0);
      }

      count() {
        const token = getComputedStyle(this).getPropertyValue('--duration-count').trim();
        const time = (parseFloat(token) || 0) * (token.endsWith('ms') ? 1 : 1000); // 0 under reduced motion
        if (!time) {
          this.visual.textContent = this.text;
          return;
        }
        let start;
        const step = (now) => {
          start ??= now;
          const progress = Math.min(1, (now - start) / time);
          if (progress < 1) {
            this.show(1 - (1 - progress) ** 3); // = --ease-out
            this.frame = requestAnimationFrame(step);
          } else {
            this.visual.textContent = this.text;
          }
        };
        this.frame = requestAnimationFrame(step);
      }

      // The number at this part of the way, written like the final one
      show(part) {
        const decimals = (this.number.split('.')[1] || '').length;
        let value = (parseFloat(this.number.replaceAll(',', '')) * part).toFixed(decimals);
        if (this.number.includes(',')) value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        this.visual.textContent = this.text.replace(this.number, () => value);
      }
    }
  );
}
