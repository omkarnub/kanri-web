/**
 * Kanri Signature Animation
 * Lazy loads and animates the creator signature when visible in the footer.
 */

(function () {
  'use strict';

  function initSignature() {
    const cards = document.querySelectorAll('.creator-signature-card');
    if (!cards.length) return;

    cards.forEach((card) => {
      const link = card.querySelector('.signature-link');
      if (!link) return;

      let loaded = false;

      function loadAndAnimate() {
        if (loaded) return;
        loaded = true;

        fetch('assets/signature-omkarnub.svg')
          .then((res) => {
            if (!res.ok) throw new Error('Network error');
            return res.text();
          })
          .then((svgText) => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(svgText, 'image/svg+xml');
            const svg = doc.querySelector('svg');
            if (!svg) return;

            svg.classList.add('signature-svg');
            link.innerHTML = '';
            link.appendChild(svg);

            // Trigger animation
            void svg.offsetWidth;
            svg.classList.add('animate');
          })
          .catch(() => {
            // Keep fallback <img> in place if fetch fails
          });
      }

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                loadAndAnimate();
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.1, rootMargin: '100px' }
        );
        observer.observe(card);
      } else {
        setTimeout(loadAndAnimate, 1000);
      }

      card.addEventListener('click', () => {
        const svg = link.querySelector('svg');
        if (svg) {
          svg.classList.remove('animate');
          void svg.offsetWidth;
          svg.classList.add('animate');
        } else {
          loadAndAnimate();
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSignature);
  } else {
    initSignature();
  }
})();
