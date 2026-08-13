// purelane-animations.js
// Purelane animation modules — stub (filled section by section)

const Purelane = (() => {

  const Scene = {
    init() {},
    recalculate() {}
  };

  const Reveal = {
    init() {}
  };

  const HeroCarousel = {
    init() {},
    goTo(blockId) {},
    resume() {}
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

  document.addEventListener('shopify:section:load',    () => init());
  document.addEventListener('shopify:section:reorder', () => Scene.recalculate());
  document.addEventListener('shopify:block:select',    e  => HeroCarousel.goTo(e.detail?.blockId));
  document.addEventListener('shopify:block:deselect',  () => HeroCarousel.resume());

  return { init, Scene, HeroCarousel };
})();

document.addEventListener('DOMContentLoaded', () => Purelane.init());
