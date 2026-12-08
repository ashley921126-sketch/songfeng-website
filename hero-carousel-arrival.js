(() => {
  const carousel = document.getElementById('hero-carousel');
  if (!carousel) return;
  const photos = [...carousel.querySelectorAll('.hero-slide')];
  const caption = document.getElementById('hero-photo-caption');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = navigator.connection?.saveData === true;
  const pendingImages = new Map();
  let current = 0;
  let push;
  let timer, loading = false, visible = false;
  const wrap = index => index % photos.length;

  function canRotate() {
    return !motion.matches && !saveData && visible && !document.hidden
      && !document.documentElement.classList.contains('intro-open');
  }
  function loadPhoto(index) {
    const photo = photos[index];
    if (photo.dataset.failed) return Promise.resolve(false);
    if (photo.complete && photo.naturalWidth > 0) return Promise.resolve(true);
    if (pendingImages.has(index)) return pendingImages.get(index);
    if (!photo.getAttribute('src')) photo.src = photo.dataset.src;
    const pending = new Promise(resolve => {
      let settled = false;
      const finish = ok => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        photo.removeEventListener('load', onLoad);
        photo.removeEventListener('error', onError);
        resolve(ok);
      };
      const onLoad = () => finish(photo.naturalWidth > 0);
      const onError = () => { photo.dataset.failed = 'true'; finish(false); };
      const timeout = setTimeout(() => finish(false), 8000);
      photo.addEventListener('load', onLoad, {once:true});
      photo.addEventListener('error', onError, {once:true});
      if (photo.complete && photo.naturalWidth > 0) finish(true);
    }).finally(() => pendingImages.delete(index));
    pendingImages.set(index, pending);
    return pending;
  }
  function stopPush() {
    if (!push) return;
    const {previous, animations} = push;
    push = undefined;
    previous.classList.remove('is-leaving');
    animations.forEach(animation => animation.cancel());
  }
  function showPhoto(target) {
    stopPush();
    const previous = photos[current];
    const next = photos[target];
    current = target;
    previous.classList.remove('is-active');
    previous.setAttribute('aria-hidden', 'true');
    next.classList.add('is-active');
    next.setAttribute('aria-hidden', 'false');
    caption.textContent = next.dataset.caption;

    if (motion.matches || typeof next.animate !== 'function') return;
    previous.classList.add('is-leaving');
    const options = {duration: 720, easing: 'cubic-bezier(.22, .61, .36, 1)', fill: 'both'};
    const animations = [
      previous.animate([{transform: 'translateX(0)'}, {transform: 'translateX(-100%)'}], options),
      next.animate([{transform: 'translateX(100%)'}, {transform: 'translateX(0)'}], options)
    ];
    const transition = {previous, animations};
    push = transition;
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (push === transition) stopPush();
    });
  }
  function schedule() {
    clearTimeout(timer);
    if (!canRotate()) {
      stopPush();
      return;
    }
    if (loading) return;
    loadPhoto(wrap(current + 1));
    timer = setTimeout(step, Number(photos[current].dataset.duration) || 3000);
  }
  async function step() {
    if (!canRotate() || loading) return;
    loading = true;
    try {
      for (let offset = 1; offset < photos.length; offset++) {
        const target = wrap(current + offset);
        const ready = await loadPhoto(target);
        if (!canRotate()) return;
        if (!ready) continue;

        showPhoto(target);
        break;
      }
    } finally {
      loading = false;
      schedule();
    }
  }
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);
  new MutationObserver(schedule).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }, {threshold:.15}).observe(carousel);
  window.addEventListener('pagehide', () => {
    clearTimeout(timer);
    stopPush();
  });
  window.addEventListener('pageshow', schedule);
})();
