/* Announcement messages: the shared carousel (isshynice-carousel.js) plus a close
   button and an optional rotation with a pause button. Previous / next, keys,
   swiping and the theme editor's block selection are in the base.
   Loaded by sections/announcement-messages.liquid, after isshynice-carousel.js.
   With one message the base does nothing and only the close button works. */

if (!customElements.get('announcement-messages')) {
  class AnnouncementMessages extends window.IsshyNiceCarousel {
    static ROTATE_MS = 7000; // time to read one message

    connectedCallback() {
      super.connectedCallback();
      this.addEventListener('click', this.onButton);
      this.rotateToggle = this.querySelector('[data-rotate-toggle]');
      if (!this.rotateToggle) return;

      const { signal } = this;
      // Hovering or tabbing into the bar holds the current message
      ['pointerenter', 'focusin'].forEach((name) => this.addEventListener(name, () => this.stopTimer(), { signal }));
      ['pointerleave', 'focusout'].forEach((name) => this.addEventListener(name, () => this.startTimer(), { signal }));
      // Theme editor: stay on the message being edited
      this.addEventListener('shopify:block:select', () => this.setPlaying(false), { signal });

      // Turning on "Reduce motion" stops the rotation at once; turning it off
      // leaves it paused, for the shopper to start again with the play button
      this.stopWatchingMotion = onIsshyNiceReducedMotionChange((reduced) => reduced && this.setPlaying(false));
      this.setPlaying(!isshynicePrefersReducedMotion());
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      this.stopTimer();
      this.stopWatchingMotion?.();
    }

    // Hook from the base: choosing a message by hand ends the rotation
    onInteract() {
      this.setPlaying(false);
    }

    // An arrow function, so adding it again after a move in the page has no effect
    onButton = (event) => {
      if (event.target.closest('[data-rotate-toggle]')) this.setPlaying(!this.playing);
      else if (event.target.closest('[data-close]')) this.close();
    };

    // ---------- Rotation ----------

    setPlaying(playing) {
      if (!this.rotateToggle) return;
      this.playing = playing;
      this.toggleAttribute('data-playing', playing);
      const { pauseLabel, playLabel } = this.rotateToggle.dataset;
      this.rotateToggle.setAttribute('aria-label', playing ? pauseLabel : playLabel);
      // Screen readers hear a message the shopper asked for, not every rotation
      this.track.setAttribute('aria-live', playing ? 'off' : 'polite');
      this.startTimer();
    }

    startTimer() {
      this.stopTimer();
      if (!this.playing || this.matches(':hover') || this.contains(document.activeElement)) return;
      this.timer = setInterval(() => this.move(1), AnnouncementMessages.ROTATE_MS);
    }

    stopTimer() {
      clearInterval(this.timer);
    }

    // ---------- Close: for the rest of the browser session ----------

    close() {
      this.stopTimer();
      document.documentElement.classList.add('announcement-messages-closed');
      try {
        sessionStorage.setItem('isshynice-announcement-messages-closed', '1');
      } catch (error) {}
      // The button is gone, so keyboard focus moves on to the logo
      document.querySelector('.header__logo')?.focus();
    }
  }

  customElements.define('announcement-messages', AnnouncementMessages);
}
