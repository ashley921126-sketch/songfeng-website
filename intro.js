(() => {
  const intro = document.getElementById('site-intro');
  const video = document.getElementById('intro-video');
  const skip = document.getElementById('intro-skip');
  const storageKey = 'songfeng-intro-seen-v1';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let seen = false;
  try { seen = sessionStorage.getItem(storageKey) === '1'; } catch {}
  if (seen || reducedMotion.matches || ['#rooms', '#inquiry-dialog'].includes(window.location.hash)) return;

  try { sessionStorage.setItem(storageKey, '1'); } catch {}
  const previousFocus = document.activeElement;
  const siblings = [...document.body.children].filter(element => element !== intro);
  const inertStates = siblings.map(element => element.inert);
  let finished = false;
  let fallbackTimer;
  let exitTimer;
  function restore() {
    clearTimeout(exitTimer);
    intro.hidden = true;
    intro.classList.remove('is-leaving');
    document.documentElement.classList.remove('intro-open');
    siblings.forEach((element, i) => { element.inert = inertStates[i]; });
    if (document.activeElement === skip) {
      const target = previousFocus !== document.body && previousFocus?.isConnected
        ? previousFocus : document.querySelector('.site-header .brand');
      target?.focus({preventScroll: true});
    }
  }
  function finish(immediate = false) {
    if (finished) { if (immediate) restore(); return; }
    finished = true;
    clearTimeout(fallbackTimer);
    video.pause();
    document.removeEventListener('keydown', onKeydown);
    reducedMotion.removeEventListener('change', onMotionChange);
    if (immediate || reducedMotion.matches) restore();
    else {
      intro.classList.add('is-leaving');
      exitTimer = setTimeout(restore, 450);
    }
  }
  function onKeydown(event) {
    if (event.key === 'Escape') { event.preventDefault(); finish(); }
    if (event.key === 'Tab') { event.preventDefault(); skip.focus(); }
  }
  function onMotionChange(event) { if (event.matches) finish(true); }
  siblings.forEach(element => { element.inert = true; });
  document.documentElement.classList.add('intro-open');
  intro.hidden = false;
  skip.focus({preventScroll: true});
  skip.addEventListener('click', () => finish());
  document.addEventListener('keydown', onKeydown);
  reducedMotion.addEventListener('change', onMotionChange);
  window.addEventListener('pagehide', () => finish(true), {once: true});
  video.addEventListener('ended', () => finish(), {once: true});
  video.addEventListener('error', () => finish(), {once: true});
  // A failed download or stalled player must never hold the homepage indefinitely.
  fallbackTimer = setTimeout(() => finish(), 16000);
  video.muted = true;
  video.src = 'assets/video/songfeng-intro.mp4';
  video.play().catch(() => finish());
})();
