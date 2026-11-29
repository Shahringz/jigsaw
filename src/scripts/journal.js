import {displayNumber} from "../i18n";
export function initJournal(signal){
  const root=document.querySelector('[data-journal]');if(!root)return;
  const lang=document.documentElement.lang, cards=[...root.querySelectorAll('[data-jj-card]')], filters=[...root.querySelectorAll('[data-jj-category]')];
  const query=root.querySelector('[data-jj-query]'),empty=root.querySelector('[data-jj-empty]'),count=root.querySelector('[data-jj-count]'),motion=root.querySelector('[data-jj-motion]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let category='all',paused=reduced.matches,frame=0;
  root.dataset.jjEnhanced='';root.querySelector('[data-jj-controls]').hidden=false;root.querySelector('[data-jj-pairs]').hidden=false;motion.hidden=false;
  function normalize(value){return value.normalize('NFKC').toLocaleLowerCase().replace(/[\u064b-\u065f\u0670]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c\u200d]+/g,'').trim()}
  function update(){
    const q=normalize(query.value);
    let n=0;
    root.toggleAttribute('data-jj-filtered',category!=='all'||q!=='');
    for(const card of cards){const show=(category==='all'||category===card.dataset.category)&&normalize(card.dataset.search).includes(q);card.hidden=!show;if(show)n++}
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jjCategory===category)));
    count.textContent=displayNumber(n,lang)+' '+root.dataset.countLabel;empty.hidden=n!==0;
  }
  filters.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.jjCategory;update()},{signal}));
  query.addEventListener('input',update,{signal});root.querySelector('[data-jj-reset]').addEventListener('click',()=>{category='all';query.value='';update();query.focus()},{signal});
  function setMotion(){root.dataset.motion=paused?'paused':'playing';motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?motion.dataset.play:motion.dataset.pause;if(paused)root.style.setProperty('--jj-cover-shift','0px')}
  setMotion();
  const opening=root.querySelector('.jj-opening-grid');if(opening&&!paused)opening.classList.add('jj-opening-arrive');
  motion.addEventListener('click',()=>{paused=!paused;setMotion()},{signal});
  const onReduced=()=>{paused=reduced.matches;setMotion()};
  if(reduced.addEventListener)reduced.addEventListener('change',onReduced,{signal});else if(reduced.addListener){reduced.addListener(onReduced);signal.addEventListener('abort',()=>reduced.removeListener(onReduced),{once:true})}
  const pairs=[...root.querySelectorAll('[data-jj-pair]')],sample=root.querySelector('[data-jj-sample]'),ratio=root.querySelector('[data-jj-ratio]'),meter=root.querySelector('[data-jj-meter]');
  pairs.forEach(b=>b.addEventListener('click',()=>{const v=Number(b.dataset.ratio);sample.style.setProperty('--sample-bg',b.dataset.bg);sample.style.setProperty('--sample-fg',b.dataset.fg);ratio.textContent=displayNumber(v.toFixed(2),lang).replace('.',lang==='en'?'.':'٫')+' : '+displayNumber(1,lang);meter.style.width=((v-1)/20*100)+'%';meter.parentElement.setAttribute('aria-valuenow',v.toFixed(2));pairs.forEach(p=>p.setAttribute('aria-pressed',String(p===b)))},{signal}));
  const feature=root.querySelector('.jj-feature');
  const tick=()=>{frame=0;const r=root.getBoundingClientRect(),span=Math.max(1,root.offsetHeight-innerHeight);root.style.setProperty('--jj-progress',String(Math.max(0,Math.min(1,-r.top/span))));if(feature&&!paused&&!feature.classList.contains('jj-offscreen')){const y=feature.getBoundingClientRect().top;root.style.setProperty('--jj-cover-shift',Math.max(-15,Math.min(15,y*.035))+'px')}};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(tick)};window.addEventListener('scroll',schedule,{passive:true,signal});window.addEventListener('resize',schedule,{passive:true,signal});schedule();
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('jj-arrive');observer.unobserve(e.target)}},{threshold:.12});cards.forEach((c,i)=>{c.style.setProperty('--jj-delay',Math.min(i%3,2)*65+'ms');observer.observe(c)});signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
    const artObserver=new IntersectionObserver(entries=>{for(const e of entries)e.target.classList.toggle('jj-offscreen',!e.isIntersecting)},{rootMargin:'80px'});
    root.querySelectorAll('.jj-art,.jj-feature').forEach(e=>artObserver.observe(e));signal.addEventListener('abort',()=>artObserver.disconnect(),{once:true});}
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
}
