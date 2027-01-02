import {test} from 'node:test';
import assert from 'node:assert/strict';
import {intakeEndpoint,sendIntake} from '../src/scripts/intake.js';
const endpoint='https://api.jigsawstudio.ir/intake/v1';
test('requires an exact approved HTTPS endpoint',()=>{
  for(const url of ['', 'http://api.jigsawstudio.ir/intake/v1','https://evil.test/intake/v1','https://api.jigsawstudio.ir.evil.test/intake/v1','https://fake@api.jigsawstudio.ir/intake/v1','https://api.jigsawstudio.ir/intake/v1?secret=1','https://api.jigsawstudio.ir/another','https://api.jigsawstudio.ir:4356/intake/v1'])assert.equal(intakeEndpoint(url),'');
  assert.equal(intakeEndpoint(endpoint),endpoint);
});
test('requires matching accepted durable receipt; no credentials',async ()=>{
  const payload={requestId:'same',kind:'feedback'};
  const original=global.fetch;
  try{
    global.fetch=async(url,opts)=>{assert.equal(url,endpoint);assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');assert.deepEqual(JSON.parse(opts.body),payload);return Response.json({accepted:true,requestId:'same'});};
    assert.equal((await sendIntake(endpoint,payload)).accepted,true);
    for(const response of [Response.json({accepted:true,requestId:'wrong'}),Response.json({accepted:false,requestId:'same'}),new Response('ok'),Response.json({accepted:true,requestId:'same'},{status:503})]){
      global.fetch=async()=>response;
      await assert.rejects(()=>sendIntake(endpoint,payload));
    }
  }finally{global.fetch=original;}
});
