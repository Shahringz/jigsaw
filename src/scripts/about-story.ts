const clamp = (v:number) => Math.max(0, Math.min(v, 1));
const ease = (v:number) => v * v * (3 - 2 * v);

let cleanup: (() => void) | undefined;

function init(){
  cleanup?.();
  cleanup = undefined;
  const root = document.querySelector<HTMLElement>('[data-about-story]');
  if (!root) return;
  const signal = new AbortController();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const intro = root.querySelector<HTMLElement>('.ab-intro');
  const cue = root.querySelector<HTMLElement>('.ab-scroll');
  const pieces = [...root.querySelectorAll<SVGGElement>('.ab-piece-back,.ab-piece-front')];
  const lines = [...root.querySelectorAll<SVGPathElement>('.ab-line')].map(path => ({path,frame:path.closest<HTMLElement>('.ab-team-frame')!}));
  const entries = root.querySelectorAll<HTMLElement>('[data-ab-enter]');
  let observer: IntersectionObserver | undefined;
  let frame = 0;

  function paint(){
    frame = 0;
    if (reduced.matches || !intro || !cue) return;
    const rect = intro.getBoundingClientRect();
    const p = ease(clamp(-rect.top / Math.max(1, rect.height * .8)));
    pieces[0]?.style.setProperty('transform', `translate(${-16*p}px,${15*p}px) rotate(${-5*p}deg)`);
    pieces[1]?.style.setProperty('transform', `translate(${22*p}px,${-18*p}px) rotate(${7*p}deg)`);
    cue.style.setProperty('--ab-progress', String(.26 + .74 * p));
    for (const {path,frame} of lines) {
      const area = frame.getBoundingClientRect();
      const p = ease(clamp((innerHeight * .84 - area.top) / Math.max(innerHeight * .48, area.height * .82, 1)));
      path.style.strokeDashoffset = String(.76 * (1 - p));
    }
  }

  function queue(){ if (!frame && !reduced.matches) frame = requestAnimationFrame(paint); }

  function configure(){
    observer?.disconnect();
    root!.toggleAttribute('data-motion',!reduced.matches);
    if (reduced.matches) {
      if(frame) cancelAnimationFrame(frame);
      frame = 0;
      for (const {path} of lines) path.style.removeProperty('stroke-dashoffset');
      for (const piece of pieces) piece.style.removeProperty('transform');
      cue?.style.removeProperty('--ab-progress');
      return;
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(records => {
        for (const {target, isIntersecting} of records) if (isIntersecting) {
          target.classList.add('ab-entered');
          observer?.unobserve(target);
        }
      }, {threshold:.16});
      for (const entry of entries) if (!entry.classList.contains('ab-entered')) observer.observe(entry);
    }
    queue();
  }

  window.addEventListener('scroll', queue, {passive:true,signal:signal.signal});
  window.addEventListener('resize', queue, {passive:true,signal:signal.signal});
  reduced.addEventListener('change',configure,{signal:signal.signal});
  cleanup=()=>{signal.abort();observer?.disconnect();if(frame)cancelAnimationFrame(frame)};
  configure();
}
init();
document.addEventListener('astro:page-load',init);
document.addEventListener('astro:before-swap',()=>{cleanup?.();cleanup=undefined});
