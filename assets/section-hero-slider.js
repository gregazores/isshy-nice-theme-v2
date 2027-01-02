/* Banner slider: the shared carousel (isshynice-carousel.js) plus one thing of its
   own: the "Next: [label]" button on phones. Changing slides, looping, keys,
   swipe, drag and the one-time nudge are all in the base. Never autoplays
   (brand guide §11). Loaded by sections/section-hero-slider.liquid, after
   isshynice-carousel.js, when it has 2+ slides. */

if (!customElements.get('hero-slider')) {
  class HeroSlider extends window.IsshyNiceCarousel {
    connectedCallback() {
      super.connectedCallback();
      this.nextUp = this.querySelector('.hero__next-up');
      this.nextUpText = this.querySelector('[data-next-up-text]');
    }

    // Hook from the base
    onChange(index) {
      this.updateNextUp(index);
    }

    // ---------- "Next: Holiday offer" (phones) ----------

    updateNextUp(index) {
      if (!this.nextUp) return;
      // Loop off, last slide: nothing comes next. Focus moves to the arrow
      // beside it rather than being lost with the button
      const isLast = !this.canMove(1);
      if (isLast && document.activeElement === this.nextUp) this.querySelector('.hero__step[data-step="1"]').focus();
      this.nextUp.hidden = isLast;
      if (isLast) return;

      const { label } = this.tabFor((index + 1) % this.slides.length).dataset;
      this.nextUpText.textContent = this.nextUp.dataset.template.replace('[label]', () => label);
    }
  }

  customElements.define('hero-slider', HeroSlider);
}
