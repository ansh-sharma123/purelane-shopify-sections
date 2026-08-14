// purelane-animations.js — Purelane animation modules (Scene, Reveal, HeroCarousel, Rotator)

const Purelane = (() => {

  const Scene = {
    sections: [],

    init() {
      this.recalculate();
      window.addEventListener('scroll', () => this._onScroll(), { passive: true });
      this._onScroll();
    },

    recalculate() {
      this.sections = [...document.querySelectorAll('[data-scene]')].map(el => ({
        el,
        scene: el.dataset.scene,
        top: el.getBoundingClientRect().top + window.scrollY
      }));
    },

    _onScroll() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const mid = window.scrollY + window.innerHeight / 2;
      let current = this.sections[0];
      for (const s of this.sections) {
        if (s.top <= mid) current = s;
      }
      if (!current) return;
      const sectionId = current.el.dataset.sectionId || current.el.closest('[data-section-id]')?.dataset.sectionId;
      const sceneEl = sectionId ? document.querySelector('#scenes-' + sectionId) : document.querySelector('.scenes');
      if (sceneEl) sceneEl.dataset.d = current.scene;
    }
  };

  const Reveal = {
    observer: null,

    init() {
      if (this.observer) this.observer.disconnect();
      this.observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
          }
        });
      }, { threshold: 0.12 });

      document.querySelectorAll('.rv').forEach(el => this.observer.observe(el));
    }
  };

  const HeroCarousel = {
    timer: null,
    currentIndex: 0,

    init() {
      const stage = document.querySelector('.hstage');
      if (!stage) return;

      const slides = stage.querySelectorAll('.hslide');
      const dotsContainer = stage.parentElement ? stage.parentElement.querySelector('.hdots') : null;
      const dots = dotsContainer ? dotsContainer.querySelectorAll('button') : [];

      if (slides.length === 0) return;

      dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
          this.goToIndex(idx);
          this.resetTimer();
        });
        dot.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            this.goToIndex(idx - 1);
            this.resetTimer();
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            this.goToIndex(idx + 1);
            this.resetTimer();
          }
        });
      });

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.Shopify?.designMode) {
        return;
      }

      this.startTimer();
    },

    goToIndex(idx) {
      const slides = document.querySelectorAll('.hslide');
      const dots = document.querySelectorAll('.hdots button');
      if (slides.length === 0) return;

      this.currentIndex = (idx + slides.length) % slides.length;

      slides.forEach((slide, i) => {
        slide.classList.toggle('on', i === this.currentIndex);
      });

      dots.forEach((dot, i) => {
        dot.classList.toggle('on', i === this.currentIndex);
      });
    },

    goTo(blockId) {
      if (!blockId) return;
      const targetSlide = document.querySelector(`[data-block-id="${blockId}"]`);
      if (targetSlide) {
        const slides = Array.from(targetSlide.parentElement.children);
        const idx = slides.indexOf(targetSlide);
        if (idx !== -1) {
          this.clearInterval();
          this.goToIndex(idx);
        }
      }
    },

    startTimer() {
      this.clearInterval();
      this.timer = setInterval(() => {
        if (document.hidden) return;
        this.goToIndex(this.currentIndex + 1);
      }, 3000);
    },

    resetTimer() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.Shopify?.designMode) return;
      this.startTimer();
    },

    clearInterval() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    },

    resume() {
      this.resetTimer();
    }
  };

  const Rotator = {
    init() {}
  };

  function init() {
    Scene.init();
    Reveal.init();
    HeroCarousel.init();
    Rotator.init();
  }

  document.addEventListener('shopify:section:load', () => {
    document.querySelectorAll('.rv:not(.in)').forEach(el => {
      Purelane.Reveal.observer?.observe(el);
    });
  });
  document.addEventListener('shopify:section:reorder', () => Purelane.Scene.recalculate());
  document.addEventListener('shopify:block:select', e => Purelane.HeroCarousel.goTo(e.detail?.blockId));
  document.addEventListener('shopify:block:deselect', () => Purelane.HeroCarousel.resume());

  return { init, Scene, Reveal, HeroCarousel, Rotator };
})();

document.addEventListener('DOMContentLoaded', () => Purelane.init());
