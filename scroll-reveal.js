(() => {
  if (!('IntersectionObserver' in window) || !window.matchMedia) return;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches) return;
  const selector = [
    '.values > *', '.center-heading', '.room-card', '.floor-layout',
    '.story-image', '.story-copy', '.journal-heading', '.journal-spread',
    '.journal-nearby', '.journal-plans', '.journal-practical',
    '.journal-faq-label', '.guest-faq-list > details',
    '.experience-content-block', '.experience-detail-cta', '.experience-related'
  ].join(',');
  const nodes = [...document.querySelectorAll(selector)].filter(node =>
    !node.parentElement.closest(selector) && !node.closest('dialog')
  );
  let observer;
  const show = (node, instant = false) => {
    if (!node || !node.hasAttribute('data-scroll-reveal')) return;
    node.dataset.scrollReveal = instant ? 'instant' : 'shown';
    observer?.unobserve(node);
  };
  const revealTarget = target => {
    if (!target) return;
    show(target.closest('[data-scroll-reveal]'), true);
    target.querySelectorAll('[data-scroll-reveal="pending"]').forEach(node => show(node, true));
  };
  const revealHash = () => {
    try { revealTarget(document.getElementById(decodeURIComponent(location.hash.slice(1)))); } catch {}
  };
  const disable = () => {
    observer?.disconnect();
    nodes.forEach(node => show(node, true));
  };
  try {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) show(entry.target); });
    }, {threshold: 0, rootMargin: '0px 0px -36px 0px'});
    nodes.forEach(node => {
      const rect = node.getBoundingClientRect();
      node.dataset.scrollReveal = rect.top < innerHeight - 36 ? 'instant' : 'pending';
      if (node.dataset.scrollReveal === 'pending') observer.observe(node);
    });
    revealHash();
    document.addEventListener('focusin', event => revealTarget(event.target));
    window.addEventListener('hashchange', revealHash);
    window.addEventListener('pageshow', () => {
      nodes.forEach(node => {
        const rect = node.getBoundingClientRect();
        if (rect.top < innerHeight - 36 && rect.bottom > 0) show(node, true);
      });
    });
    preference.addEventListener('change', event => { if (event.matches) disable(); });
  } catch {
    disable();
  }
})();
