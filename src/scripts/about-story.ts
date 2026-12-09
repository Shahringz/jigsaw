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
  const method=get('.ab-method'), crew=get('.ab-crew');
  const line=[...root.querySelectorAll<SVGPathElement>('.ab-line')];
  const seam=root.querySelector<SVGPathElement>('.ab-seam path')!;
  const pieces=[...root.querySelectorAll<SVGGElement>('.ab-piece-back,.ab-piece-front')];
  const cards=[...root.querySelectorAll<HTMLElement>('.ab-steps li')];
  const portraits=[...root.querySelectorAll<HTMLElement>('.ab-slot')];
  const copies=[get('.ab-intro .ab-copy'),get('.ab-method .ab-copy'),get('.ab-crew .ab-copy')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), short=matchMedia('(max-height: 560px)');
  const signal=new AbortController();let raf=0;
  function paint(){
    raf=0;
    if(reduced.matches||short.matches){
      root!.removeAttribute('data-motion');
      for(const e of [...copies,...cards,...portraits,...pieces,method,crew,...line,get('.ab-scroll')])e.removeAttribute('style');
      return;
    }
    root!.setAttribute('data-motion','');
    const p=clamp(-reel.getBoundingClientRect().top/Math.max(1,reel.offsetHeight-stage.offsetHeight));
    stage.dataset.progress=p.toFixed(3);
    const first=ease(span(p,.14,.42)), second=ease(span(p,.54,.79));
    const wipe=(el:HTMLElement,n:number,reverse:boolean)=>{
      const x=114-138*n,y=103-134*n;
      const a=reverse?y:x,b=reverse?x:y;
      el.style.clipPath=`polygon(0 ${a}%,100% ${b}%,100% 100%,0 100%)`;
      if(n>0&&n<1)seam.setAttribute('d',`M-8 ${a*8} L398 ${b*8}`);
    };
    seam.removeAttribute('d'); wipe(method,first,false); wipe(crew,second,true);
    const strokes=[.48+.52*ease(span(p,0,.33)),ease(span(p,.18,.59)),ease(span(p,.57,.99))];
    line.forEach((v,n)=>v.style.strokeDashoffset=String(1-strokes[n]));
    pieces[0].style.transform=`translate(${-48*first}px,${37*first}px) rotate(${-17*first}deg)`;
    pieces[1].style.transform=`translate(${63*first}px,${-44*first}px) rotate(${15*first}deg)`;
    const inA=ease(span(p,.19,.39)),inB=ease(span(p,.61,.80));
    copies[0].style.transform=`translateY(${-36*first}px)`;
    copies[1].style.transform=`translateY(${36*(1-inA)-20*second}px)`;
    copies[2].style.transform=`translateY(${36*(1-inB)}px)`;
    cards.forEach((c,n)=>{const a=ease(span(p,.24+n*.037,.43+n*.029));c.style.opacity=String(a);c.style.transform=`translate(${(1-a)*(n%2?54:-54)}px,${(1-a)*39}px) rotate(${(1-a)*(n-1)*11}deg)`;});
    portraits.forEach((c,n)=>{const a=ease(span(p,.65+n*.039,.81+n*.035)); const sign=n%2?1:-1;c.style.opacity=String(clamp(a*1.7));c.style.transform=`translate3d(${(1-a)*sign*(42+n*5)}px,${(1-a)*(43+n*8)}px,0) rotate(${sign*(1-a)*15}deg) scale(${.82+a*.18})`;});
    get('.ab-scroll').style.opacity=String(1-span(p,.03,.13));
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
