// Treat images as an editorial sequence: a single arrival, then optional depth on pointer.
export function initJournalArtwork(signal) {
  const root = document.querySelector('[data-journal], [data-article]');
  if (!root || signal.aborted) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const surfaces = [...root.querySelectorAll('[data-journal-art]')];
  let observer;
  const canPlay = () => !signal.aborted && !motion.matches &&
    root.dataset.motion === 'playing' && !document.hidden;
  const reveal = (surface) => {
    if (!canPlay() || surface.hasAttribute('data-art-arrived')) return;
    surface.dataset.artArrived = '';
    observer?.unobserve(surface);
  };
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      for (const {target, isIntersecting} of entries) if (isIntersecting) reveal(target);
    }, {threshold: .2});
    const sync = () => {
      observer.disconnect();
      if (canPlay()) for (const item of surfaces) {
        if (!item.hasAttribute('data-art-arrived')) observer.observe(item);
      }
    };
    const settings = new MutationObserver(sync);
    settings.observe(root, {attributes: true, attributeFilter: ['data-motion']});
    motion.addEventListener('change', sync, {signal});
    document.addEventListener('visibilitychange', sync, {signal});
    signal.addEventListener('abort', () => { observer.disconnect(); settings.disconnect(); }, {once: true});
    sync();
  }
  for (const surface of surfaces) {
    const reset = () => {
      delete surface.dataset.artTracking;
      surface.style.removeProperty('--art-pointer-x');
      surface.style.removeProperty('--art-pointer-y');
      surface.style.removeProperty('--art-rotate-x');
      surface.style.removeProperty('--art-rotate-y');
    };
    surface.addEventListener('pointermove', (event) => {
      if (!canPlay() || !pointer.matches || event.pointerType !== 'mouse') return;
      const rect = surface.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
      surface.dataset.artTracking = '';
      surface.style.setProperty('--art-pointer-x', `${(x * 7).toFixed(2)}px`);
      surface.style.setProperty('--art-pointer-y', `${(y * 6).toFixed(2)}px`);
      surface.style.setProperty('--art-rotate-x', `${(-y * 4).toFixed(2)}deg`);
      surface.style.setProperty('--art-rotate-y', `${(x * 5).toFixed(2)}deg`);
    }, {passive: true, signal});
    surface.addEventListener('pointerleave', reset, {signal});
    signal.addEventListener('abort', reset, {once: true});
  }
}
