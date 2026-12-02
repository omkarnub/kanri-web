/**
 * Smooth scrolling for Kanri: Lenis (desktop wheel/keyboard inertia) driven by the GSAP ticker
 * so ScrollTrigger, parallax and the pinned hero all update in the same frame.
 * Touch devices keep native momentum scrolling (the smoothest option on mobile).
 */
(() => {
  'use strict';

  const hasGsap = typeof window.gsap !== 'undefined';
  const hasST = hasGsap && typeof window.ScrollTrigger !== 'undefined';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (hasST) {
    gsap.registerPlugin(ScrollTrigger);
    // Don't recalculate pinned sections when the mobile URL bar shows/hides
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  if (hasGsap) gsap.ticker.lagSmoothing(0);

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  if (reduced || typeof window.Lenis === 'undefined') {
    window.kanriScrollTo = (target) => {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    };
    return;
  }

  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,          // native touch scrolling on phones/tablets
    wheelMultiplier: 1,
    touchMultiplier: 1,
    anchors: false
  });
  window.lenis = lenis;

  if (hasST) lenis.on('scroll', ScrollTrigger.update);
  if (hasGsap) {
    gsap.ticker.add((time) => lenis.raf(time * 1000));
  } else {
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // Anchor links use Lenis so they glide instead of fighting it
  window.kanriScrollTo = (target) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (el) lenis.scrollTo(el, { offset: -72, duration: 1.4 });
  };

  // Pause smoothing while a modal/drawer locks scroll
  new MutationObserver(() => {
    const locked = document.body.classList.contains('menu-open') ||
      document.body.style.overflow === 'hidden';
    locked ? lenis.stop() : lenis.start();
  }).observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });

  window.addEventListener('load', () => hasST && ScrollTrigger.refresh());
})();
