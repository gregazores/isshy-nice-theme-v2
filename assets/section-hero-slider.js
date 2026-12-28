/* Banner slider: the shared carousel (pmd-carousel.js) plus two things of its
   own: the "Next: [label]" button on phones, and a one-time nudge in Slide
   mode that shows touch shoppers there is more. Changing slides, looping,
   keys, swipe and drag are all in the base. Never autoplays (brand guide §11).
   Loaded by sections/section-hero-slider.liquid, after pmd-carousel.js, when
   it has 2+ slides. */

if (!customElements.get('hero-slider')) {
  class HeroSlider extends window.PmdCarousel {
    static NUDGE_KEY = 'pmd-hero-nudged'; // sessionStorage: the hint plays once per visit

    connectedCallback() {
      super.connectedCallback();
      this.nextUp = this.querySelector('.hero__next-up');
      this.nextUpText = this.querySelector('[data-next-up-text]');
      this.interacted = false; // the shopper has used the controls: no nudge
      this.scheduleNudge();
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      this.cancelNudge();
    }

    // ---------- Hooks from the base ----------

    onInteract() {
      this.interacted = true;
      this.cancelNudge();
    }

    onChange(index) {
      this.cancelNudge();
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

    // ---------- The one-time nudge (Slide mode, touch screens) ----------

    scheduleNudge() {
      if (!this.slideMode || window.Shopify?.designMode || !window.matchMedia('(pointer: coarse)').matches) return;
      try {
        if (sessionStorage.getItem(HeroSlider.NUDGE_KEY)) return;
      } catch (error) {}

      // Once the slider is half on screen, wait for the photo to settle
      this.nudgeObserver = new IntersectionObserver(
        (entries) => {
          if (!entries[0].isIntersecting) return;
          this.nudgeObserver.disconnect();
          this.nudgeTimer = setTimeout(() => this.nudge(), this.duration('--duration-hero'));
        },
        { threshold: 0.5 }
      );
      this.nudgeObserver.observe(this);
    }

    nudge() {
      if (this.interacted || this.busy || pmdPrefersReducedMotion()) return;
      try {
        sessionStorage.setItem(HeroSlider.NUDGE_KEY, '1');
      } catch (error) {}
      this.setPeek('next');
      this.classList.add('is-nudging');
      this.nudgeTimer = setTimeout(() => this.endNudge(), this.duration('--duration-slow'));
    }

    endNudge() {
      this.classList.remove('is-nudging');
      this.clearPeek();
    }

    cancelNudge() {
      clearTimeout(this.nudgeTimer);
      this.nudgeObserver?.disconnect();
      if (this.classList.contains('is-nudging')) this.endNudge();
    }
  }

  customElements.define('hero-slider', HeroSlider);
}
