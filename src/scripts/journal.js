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
  query.addEventListener('input',update,{signal});root.querySelector('[data-jj-reset]').addEventListener('click',()=>{category='all';query.value='';update();query.focus()},{signal});
  function setMotion(){
    root.dataset.motion=paused?'paused':'playing';
    if(motion){
      motion.hidden=reduced.matches;
      motion.setAttribute('aria-pressed',String(paused));
      motion.querySelector('[data-jj-motion-label]').textContent=paused?motion.dataset.play:motion.dataset.pause;
    }
    if(paused)root.style.setProperty('--jj-cover-shift','0px')
  }
  setMotion();
  const opening=root.querySelector('.jj-opening-grid');if(opening&&!paused)opening.classList.add('jj-opening-arrive');
  motion?.addEventListener('click',()=>{paused=!paused;setMotion()},{signal});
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
    const reveal = [...cards, ...root.querySelectorAll('[data-jj-category], .jj-search')];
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
          nextReplay.set(target, {next: null, stagger: art.indexOf(target) % 4});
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
      for (const [item, state] of nextReplay) {
        if (!item.hasAttribute('data-art-arrived') || item.closest('[hidden]')) continue;
        const tracks = item.getAnimations({subtree:true}).filter(track => track.animationName?.startsWith('jsn-'));
        if (!tracks.length || tracks.some(track => track.pending || track.playState !== 'finished')) {
          state.next = null;
          continue;
        }
        // Start the hold after the last visible layer finishes, not from its entrance time.
        state.next ??= now + 940 + state.stagger * 105;
        if (now < state.next) continue;
        // Flush the reset before restoring rules, so the same CSS track actually restarts.
        item.setAttribute('data-jj-loop-reset', '');
        const part = item.querySelector('[class*="jsn-"]');
        if (part) void getComputedStyle(part).animationName;
        item.removeAttribute('data-jj-loop-reset');
        item.dataset.jjReplay = String(Number(item.dataset.jjReplay || 0) + 1);
        state.next = null;
      }
    }, 125);
    signal.addEventListener('abort', () => {
      observer.disconnect();
      artObserver.disconnect();
      clearInterval(timer);
    }, {once: true});
  }
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
}
