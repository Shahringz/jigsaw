import test from 'node:test';
import assert from 'node:assert/strict';
import {navigate} from './live-navigation.mjs';
const url='https://jigsawstudio.ir/ar/blog/campaign-one-goal/';
function mock(statuses,headers={}){let i=0;return {get calls(){return i},goto:async()=>{const code=statuses[i++];return {status:()=>code,headers:()=>headers}}}}
test('recover temporary 503, with a bounded delay',async()=>{const p=mock([503,200]),d=[];const r=await navigate(p,url,{},async ms=>d.push(ms));assert.equal(r.status(),200);assert.equal(p.calls,2);assert.deepEqual(d,[1000])});
test('persistent outage is not hidden',async()=>{const p=mock([503,503,503]);assert.equal((await navigate(p,url,{},async()=>{})).status(),503);assert.equal(p.calls,3)});
test('404 and local errors are never retried',async()=>{for(const [code,u] of [[404,url],[503,'http://localhost:4173/']]){const p=mock([code,200]);assert.equal((await navigate(p,u,{},async()=>{})).status(),code);assert.equal(p.calls,1)}});
test('respect a reasonable Retry-After and fail on long outage',async()=>{const p=mock([429,200],{'retry-after':'7'}),d=[];await navigate(p,url,{},async ms=>d.push(ms));assert.deepEqual(d,[7000]);const q=mock([503,200],{'retry-after':'120'});assert.equal((await navigate(q,url,{},async()=>{})).status(),503);assert.equal(q.calls,1)});
test('navigation exceptions remain errors',async()=>{const p={goto:async()=>{throw Error('network failure')}};await assert.rejects(navigate(p,url),/network failure/)});
