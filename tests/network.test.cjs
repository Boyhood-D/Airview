const { test } = require('node:test');
const assert = require('node:assert/strict');
test('request boundary validates coordinates, normalizes and enforces cooldown', async()=>{
  const original=global.fetch;let calls=0;global.fetch=async url=>{calls++;assert.match(url,/api\.adsb\.lol\/v2\/point\/46\.8000\/8\.2000\/250/);return {ok:true,json:async()=>({ac:[]}),headers:new Headers()};};
  try{const {traffic}=require('../src/network.cjs');await assert.rejects(()=>traffic({lat:999,lon:0}));const first=await traffic({lat:46.8,lon:8.2});assert.equal(first.ok,true);assert.deepEqual(first.aircraft,[]);const second=await traffic({lat:46.8,lon:8.2});assert.equal(second.ok,true);assert.equal(second.cached,true);assert.equal(calls,1);}finally{global.fetch=original;}
});
test('429 respects retry delay and reports no synthetic traffic',async()=>{
  const original=global.fetch;global.fetch=async()=>({ok:false,status:429,headers:new Headers({'retry-after':'1800'})});
  try{const {traffic}=require('../src/network.cjs');const result=await traffic({provider:'opensky',lat:0,lon:0});assert.equal(result.ok,false);assert.equal(result.retryAfter,1800);assert.equal(result.aircraft,undefined);}finally{global.fetch=original;}
});
test('restart restores the dated snapshot without consuming another quota request',async()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'airview-traffic-')),original=global.fetch;let calls=0;
 global.fetch=async()=>{calls++;return {ok:true,json:async()=>({ac:[]}),headers:new Headers()};};
 try{const api=require('../src/network.cjs');api.configureBudgetDir(dir);const query={provider:'adsb',lat:46.8,lon:8.2},first=await api.traffic(query);api.configureBudgetDir(dir);const restored=await api.traffic(query);assert.ok(restored.ok&&restored.cached);assert.equal(restored.receivedAt,first.receivedAt);assert.equal(calls,1);}finally{global.fetch=original;fs.rmSync(dir,{recursive:true,force:true});}
});

test('an unreachable provider costs no quota and is retried after one minute',async()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'airview-offline-')),original=global.fetch,warn=console.warn;console.warn=()=>{};
 global.fetch=async()=>{throw Object.assign(new TypeError('fetch failed'),{cause:{code:'ENOTFOUND'}});};
 try{const api=require('../src/network.cjs');api.configureBudgetDir(dir);const result=await api.traffic({provider:'opensky',lat:0,lon:0});assert.equal(result.ok,false);assert.ok(result.retryAfter>=59&&result.retryAfter<=60);
  const plan=require('../src/quota.cjs').createBudget(path.join(dir,'traffic-budget.json')).plan('opensky');assert.equal(plan.remaining,400);assert.ok(plan.wait<=60);
 }finally{global.fetch=original;console.warn=warn;fs.rmSync(dir,{recursive:true,force:true});}
});
test('a timeout reports the cooldown that is actually enforced',async()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'airview-timeout-')),original=global.fetch,warn=console.warn;let calls=0;console.warn=()=>{};
 global.fetch=async()=>{calls++;throw new DOMException('timed out','TimeoutError');};
 try{const api=require('../src/network.cjs');api.configureBudgetDir(dir);const query={provider:'opensky',lat:0,lon:0},first=await api.traffic(query),second=await api.traffic(query);
  assert.equal(calls,1);assert.equal(first.ok,false);assert.equal(second.pending,true);assert.ok(Math.abs(first.retryAfter-second.retryAfter)<=1);
  const both=await api.traffic({...query,provider:'auto'});assert.equal(both.ok,false);assert.ok(both.retryAfter>=10);
 }finally{global.fetch=original;console.warn=warn;fs.rmSync(dir,{recursive:true,force:true});}
});
