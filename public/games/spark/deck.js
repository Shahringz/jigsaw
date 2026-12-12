/* Version 2: seeded mechanics shared across locales. No network or telemetry. */
(function (root) {
  'use strict';
  function rng(s) {
    let n=2166136261;
    for(const c of s) n=Math.imul(n^c.charCodeAt(0),16777619);
    n=n||1;
    return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296};
  }
  function shuffle(xs,r){
    const a=xs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
  }
  const rotation=(a,n)=>a.map((_,i)=>a[(n-1-i%n)*n+Math.floor(i/n)]);
  const mirror=(a,n)=>a.map((_,i)=>a[i-i%n+n-1-i%n]);
  function unique(a){const seen=new Set();return a.filter(x=>{const k=JSON.stringify(x);if(seen.has(k))return false;seen.add(k);return true})}
  function make(i,date,attempt,L,mode){
    const k=i%5,t=(i-k)/5,level=mode==='daily'?1+t:Math.min(2,Math.floor(t/3));
    const r=rng(date+'/jg2/'+i+'/'+attempt), n=(a,b)=>a+Math.floor(r()*(b-a+1));
    let q={k,category:L.categories[k],level,kind:'text',sample:null};
    if(k===0){
      const a=n(2,8),b=n(2,6),c=n(2,4),m=(t+level)%3;
      const series=Array.from({length:7},(_,j)=>{
        if(m===0)return a+b*j+c*j*(j-1)/2;
        if(m===1)return j%2===0?a+b*(j/2):a+c+9+c*((j-1)/2);
        return (a+b*j)*(j%2?2:1);
      });
      const correct=series.pop(),gap=correct-series[series.length-1];
      const choices=unique([correct,series[series.length-1]+b,series[series.length-1]+gap-c,correct+b,correct+c+2,correct-1,correct+1]);
      q={...q,kind:'series',title:L.series,sample:series,correct,choices:choices.slice(0,4),reason:L.patterns[m](a,b,c)};
    }
    if(k===1){
      const side=level===0?3:4, original=Array(side*side).fill(false);
      for(const p of shuffle(original.map((_,j)=>j),r).slice(0,level===0?4:n(5,7)))original[p]=true;
      const cw=rotation(original,side),half=rotation(cw,side),ccw=rotation(half,side);
      const reflected=mirror(original,side), both=mirror(cw,side);
      const m=level===2?2:level===1?1:t%2,correct=[cw,ccw,both][m];
      const choices=unique([correct,cw,ccw,half,original,reflected,mirror(ccw,side),mirror(half,side)]);
      if(choices.length<4 || JSON.stringify(correct)===JSON.stringify(original))return null;
      q={...q,kind:'grid',title:L.spatial[m][0],reason:L.spatial[m][1],sample:original,n:side,correct,choices:choices.slice(0,4)};
    }
    if(k===2){
      const glyphs=['●','▲','■','◆','✿','★','☾','✚'], count=level===2?7:level===1?6:5;
      const sample=shuffle(glyphs,r).slice(0,count);
      const m=level===2?2:level===1?1:t%2;
      const correct=m===2?sample.slice().reverse():m===1?sample.slice(1,-1):sample;
      const candidates=[correct,...(m===2?[sample]:m===1?[sample.slice(0,-2),sample.slice(2)]:[])];
      for(const j of shuffle(correct.map((_,i)=>i),r)){const a=correct.slice(),p=(j+1)%a.length;[a[j],a[p]]=[a[p],a[j]];candidates.push(a)}
      q={...q,kind:'memory',title:L.remember,ask:L.memory[m][0],sample,correct,choices:unique(candidates).slice(0,4),reason:L.memory[m][1](correct.map(g=>L.glyphs[glyphs.indexOf(g)]).join(L.separator))};
    }
    if(k===3){
      // A rotating set of ten locally authored verbal items, without duplicates within a deck.
      const offset=Math.floor(rng(date+'/jg2/words')()*L.words.length);
      const [title,correct,...tail]=L.words[(offset+t)%L.words.length],reason=tail.pop();
      q={...q,title,correct,choices:[correct,...tail],reason};
    }
    if(k===4){
      const a=n(3,9),b=n(3,8),c=n(2,7);
      if(level===2){
        const full=a+b+c,correct=full;
        q={...q,kind:'logic',title:L.logic[1][0],sample:L.logic[1][1](a+b,b+c,a+c),correct,choices:[correct,correct-1,correct+2,correct+4],reason:L.logic[1][2](full,a,correct)};
      }else{
        const x=level===0?2:3,y=level===0?1:2,correct=x*a+y*b;
        q={...q,kind:'logic',title:L.logic[0][0],sample:L.logic[0][1](a+b,a+2*b,x,y),correct,choices:[correct,correct+1,correct-2,correct+4],reason:L.logic[0][2](a,b)};
      }
    }
    q.choices=shuffle(q.choices,r);q.answer=q.choices.indexOf(q.correct);return q;
  }
  function deck(date,mode,L){
    const out=[],keys=new Set();
    for(let i=0;i<(mode==='daily'?10:50);i++){
      for(let attempt=0;;attempt++){
        if(attempt>99)throw new Error('Unable to build distinct Spark deck');
        const q=make(i,date,attempt,L,mode);if(!q)continue;
        const key=q.k+'/'+JSON.stringify(q.sample??q.title);
        if(!keys.has(key)){out.push(q);keys.add(key);break}
      }
    }
    return out;
  }
  root.SparkDeck={deck};
})(globalThis);
