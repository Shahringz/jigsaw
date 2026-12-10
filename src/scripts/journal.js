import {displayNumber} from "../i18n";
export function initJournal(signal){
  const root=document.querySelector('[data-journal]');if(!root)return;
  const lang=document.documentElement.lang, cards=[...root.querySelectorAll('[data-jj-card]')], filters=[...root.querySelectorAll('[data-jj-category]')];
  const query=root.querySelector('[data-jj-query]'),empty=root.querySelector('[data-jj-empty]'),count=root.querySelector('[data-jj-count]'),motion=root.querySelector('[data-jj-motion]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let category='all',paused=reduced.matches,frame=0;
  root.dataset.jjEnhanced='';root.querySelector('[data-jj-controls]').hidden=false;root.querySelector('[data-jj-pairs]').hidden=false;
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
  root.querySelector('[data-jj-topic]')?.addEventListener('click', event => {
    category = event.currentTarget.dataset.jjTopic;
    query.value = '';
    update();
    // Keep the native jump and also make the filtered archive easy to reach by keyboard.
    root.querySelector('#jj-archive-heading')?.focus({preventScroll: true});
  }, {signal});
  query.addEventListener('input',update,{signal});root.querySelector('[data-jj-reset]').addEventListener('click',()=>{category='all';query.value='';update();query.focus()},{signal});
  function setMotion(){motion.hidden=reduced.matches;root.dataset.motion=paused?'paused':'playing';motion.setAttribute('aria-pressed',String(paused));motion.querySelector('[data-jj-motion-label]').textContent=paused?motion.dataset.play:motion.dataset.pause;if(paused)root.style.setProperty('--jj-cover-shift','0px')}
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
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) if (isIntersecting) {
        if (paused || reduced.matches || target.matches(':focus-within') || root.hasAttribute('data-jj-filtered')) target.classList.add('jj-no-arrive');
        target.classList.add('jj-arrive');
        observer.unobserve(target);
      }
    }, {threshold: .10});
    const reveal = [...cards, ...root.querySelectorAll('[data-jj-category], .jj-search, .jj-editorial-link')];
    reveal.forEach((item, index) => {
      const beat = cards.includes(item) ? index % 3 : (index - cards.length) % 4;
      item.style.setProperty('--jj-delay', beat * 58 + 'ms');
      observer.observe(item);
    });

    // Replay the actual title-specific sequence with a calm interval between plays.
    // Keep the initial animation and the small shareable SVG fallback unchanged.
    const nextReplay = new Map();
    const art = [...root.querySelectorAll('.jj-art, .jj-feature')];
    const artObserver = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        target.classList.toggle('jj-offscreen', !isIntersecting);
        if (!target.hasAttribute('data-editorial-scene')) continue;
        if (isIntersecting) {
          const stagger = art.indexOf(target) % 4;
          nextReplay.set(target, performance.now() + 6400 + stagger * 530);
        } else {
          nextReplay.delete(target);
        }
      }
    }, {threshold: .12});
    art.forEach(item => {
      item.classList.add('jj-offscreen');
      artObserver.observe(item);
    });
    function updateTabState() { root.toggleAttribute('data-jj-tab-hidden', document.hidden); }
    updateTabState();
    document.addEventListener('visibilitychange', updateTabState, {signal});
    const timer = setInterval(() => {
      if (paused || reduced.matches || document.hidden) return;
      const now = performance.now();
      for (const [item, due] of nextReplay) {
        if (now < due || !item.hasAttribute('data-art-arrived') || item.closest('[hidden]')) continue;
        // Flush the reset before restoring rules, so the same CSS track actually restarts.
        item.setAttribute('data-jj-loop-reset', '');
        const part = item.querySelector('[class*="jsn-"]');
        if (part) void getComputedStyle(part).animationName;
        item.removeAttribute('data-jj-loop-reset');
        item.dataset.jjReplay = String(Number(item.dataset.jjReplay || 0) + 1);
        nextReplay.set(item, now + 6900 + art.indexOf(item) % 4 * 470);
      }
    }, 350);
    signal.addEventListener('abort', () => {
      observer.disconnect();
      artObserver.disconnect();
      clearInterval(timer);
    }, {once: true});
  }
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
}
