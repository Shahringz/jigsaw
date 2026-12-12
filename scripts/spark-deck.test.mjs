import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const path = new URL('../public/games/spark/',import.meta.url);
const script = ['deck.js','copy.js'].map(file=>readFileSync(new URL(file,path),'utf8')).join('\n');
for(const lang of ['fa','en','ar'])test(`Spark decks: ${lang}`,()=>{
  const state=vm.createContext({document:{documentElement:{lang}}});
  vm.runInContext(script,state);
  const {SparkDeck:{deck},SparkCopy:L}=state;
  for(let i=0;i<120;i++){
    const date=new Date(Date.UTC(2026,11,12+i)).toISOString().slice(0,10);
    for(const mode of ['daily','all']){
      const a=deck(date,mode,L);
      assert.equal(a.length,mode==='daily'?10:50);
      if(i===0)assert.equal(JSON.stringify(a),JSON.stringify(deck(date,mode,L)));
      assert.equal(new Set(a.map(q=>q.k+':'+JSON.stringify(q.sample??q.title))).size,a.length);
      assert.ok(a.every(q=>q.choices.length===4
        &&new Set(q.choices.map(x=>JSON.stringify(x))).size===4
        &&q.choices[q.answer]===q.correct&&q.title&&q.reason));
      assert.ok(a.slice(-5).every(q=>q.level===2));
      assert.ok(a.some(q=>q.kind==='memory'&&q.level===2&&q.sample[0]===q.correct[q.correct.length-1]));
      if(mode==='daily')assert.ok(a.every(q=>q.level>=1));
    }
  }
});
