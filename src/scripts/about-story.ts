const clamp=(v:number)=>Math.max(0,Math.min(v,1));
const span=(v:number,a:number,b:number)=>clamp((v-a)/(b-a));
const ease=(v:number)=>v*v*(3-2*v);
let cleanup: (()=>void) | undefined;
function init(){
  cleanup?.(); cleanup=undefined;
  const root=document.querySelector<HTMLElement>('[data-about-story]');
  if(!root)return;
  const get=(s:string)=>root.querySelector<HTMLElement>(s)!;
  const reel=get('.ab-reel'), stage=get('.ab-stage');
  const scenes=[...root.querySelectorAll<HTMLElement>('.ab-crew')];
  const line=[...root.querySelectorAll<SVGPathElement>('.ab-line')];
  const seam=root.querySelector<SVGPathElement>('.ab-seam path')!;
  const pieces=[...root.querySelectorAll<SVGGElement>('.ab-piece-back,.ab-piece-front')];
  const portraits=[...root.querySelectorAll<HTMLElement>('.ab-slot')];
  const copies=[...root.querySelectorAll<HTMLElement>('.ab-copy')];
  const scroll=get('.ab-scroll');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), short=matchMedia('(max-height: 619px)');
  const signal=new AbortController();let raf=0;
  function paint(){
    raf=0;
    if(reduced.matches||short.matches){
      root!.removeAttribute('data-motion');
      stage.removeAttribute('data-progress');
      for(const e of [...copies,...portraits,...pieces,...scenes,...line,scroll])e.removeAttribute('style');
      return;
    }
    root!.setAttribute('data-motion','');
    const p=clamp(-reel.getBoundingClientRect().top/Math.max(1,reel.offsetHeight-stage.offsetHeight));
    stage.dataset.progress=p.toFixed(3);
    const first=ease(span(p,.16,.38)), second=ease(span(p,.56,.77));
    const wipe=(el:HTMLElement,n:number,reverse:boolean)=>{
      const x=126-157*n,y=103-132*n;
      const a=reverse?y:x,b=reverse?x:y;
      el.style.clipPath=`polygon(0 ${a}%,100% ${b}%,100% 100%,0 100%)`;
      if(n>0&&n<1)seam.setAttribute('d',`M-8 ${a*8} L398 ${b*8}`);
    };
    seam.removeAttribute('d'); wipe(scenes[0],first,false); wipe(scenes[1],second,true);
    const strokes=[.30+.70*ease(span(p,.22,.52)),.3+.7*ease(span(p,.62,.94))];
    scroll.style.setProperty('--ab-progress',String(.26+.74*ease(span(p,0,.24))));
    line.forEach((v,n)=>v.style.strokeDashoffset=String(1-strokes[n]));
    pieces[0].style.transform=`translate(${-33*first}px,${36*first}px) rotate(${-12*first}deg)`;
    pieces[1].style.transform=`translate(${40*first}px,${-40*first}px) rotate(${14*first}deg)`;
    const inA=ease(span(p,.20,.38)),inB=ease(span(p,.60,.77));
    copies[0].style.transform=`translateY(${-30*first}px)`;
    copies[1].style.transform=`translateY(${41*(1-inA)-20*second}px)`;
    copies[2].style.transform=`translateY(${40*(1-inB)}px)`;
    portraits.forEach((c,n)=>{
      const j=n%3, group=n>=3?.39:0, a=ease(span(p,.26+group+j*.044,.40+group+j*.041));
      const sign=j%2?1:-1;c.style.opacity=String(clamp(a*1.6));
      c.style.transform=`translate3d(${(1-a)*sign*(27+j*6)}px,${(1-a)*(32+j*8)}px,0) rotate(calc(var(--angle) + ${sign*(1-a)*7}deg)) scale(${.92+a*.08})`;
    });
    scroll.style.opacity=String(1-span(p,.03,.13));
  }
  function queue(){if(!raf)raf=requestAnimationFrame(paint)}
  window.addEventListener('scroll',queue,{passive:true,signal:signal.signal});
  window.addEventListener('resize',queue,{passive:true,signal:signal.signal});
  for(const m of [reduced,short])m.addEventListener('change',queue,{signal:signal.signal});
  cleanup=()=>{signal.abort();if(raf)cancelAnimationFrame(raf)};
  paint();
}
init();
document.addEventListener('astro:page-load',init);
document.addEventListener('astro:before-swap',()=>{cleanup?.();cleanup=undefined});
