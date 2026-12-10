let disconnect: (() => void) | undefined;
function initNetwork() {
  disconnect?.();
  disconnect = undefined;
  const root = document.querySelector<HTMLElement>('[data-nx]');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  if (!root || media.matches || !('IntersectionObserver' in window)) return;
  const chapters = [...root.querySelectorAll<HTMLElement>('.nx-grid')];
  const partner = root.querySelector<HTMLElement>('[data-nx-partner]');
  let frame = 0;
  let moving = false;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('nx-arrive');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.14 });
  const sceneObserver = new IntersectionObserver(([entry]) => {
    moving = entry.isIntersecting;
    if (moving) requestUpdate();
  });
  function paint() {
    frame = 0;
    if (!moving || !partner) return;
    const rect = partner.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (window.innerHeight * .8 - rect.top) / (window.innerHeight * .58)));
    partner.style.setProperty('--join', progress.toFixed(3));
  }
  function requestUpdate() { if (moving && !frame) frame = requestAnimationFrame(paint); }
  chapters.forEach((element) => observer.observe(element));
  if (partner) sceneObserver.observe(partner);
  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', requestUpdate, { passive: true });
  function onPreference(event: MediaQueryListEvent) { if (event.matches) disconnect?.(); }
  media.addEventListener('change', onPreference);
  disconnect = () => {
    observer.disconnect();
    sceneObserver.disconnect();
    partner?.style.removeProperty('--join');
    if (frame) cancelAnimationFrame(frame);
    removeEventListener('scroll', requestUpdate);
    removeEventListener('resize', requestUpdate);
    media.removeEventListener('change', onPreference);
  };
}
document.addEventListener('astro:before-swap', () => disconnect?.());
document.addEventListener('astro:page-load', initNetwork);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initNetwork, { once:true });
else initNetwork();
