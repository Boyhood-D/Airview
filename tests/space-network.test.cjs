const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const csv='OBJECT_NAME,NORAD_CAT_ID,EPOCH,MEAN_MOTION,ECCENTRICITY\nISS,25544,2026-11-18T00:00:00Z,15.5,0.0001\n';
function fresh(){delete require.cache[require.resolve('../src/space-network.cjs')];return require('../src/space-network.cjs');}
test('orbital CSV requests are coalesced and successful elements are cached',async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'airview-catalog-')),old=global.fetch;let calls=0;global.fetch=async url=>{calls++;assert.match(url,/FORMAT=CSV/);return {ok:true,headers:new Headers(),text:async()=>csv};};try{const api=fresh(),options={bootstrapFile:path.join(dir,'missing')},r=await Promise.all([api.satellites(dir,options),api.satellites(dir,options)]);assert.equal(calls,1);assert.ok(r.every(v=>v.ok));await api.satellites(dir,options);assert.equal(calls,1);}finally{global.fetch=old;fs.rmSync(dir,{recursive:true,force:true});}});
test('a dated starter displays real objects on first launch without a network connection',async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'airview-seed-')),old=global.fetch;global.fetch=async()=>{throw Error('offline');};try{const bootstrapFile=path.join(dir,'seed.json');fs.writeFileSync(bootstrapFile,JSON.stringify({fetchedAt:Date.now(),partial:true,data:require('../src/catalog.cjs').parseCatalog(csv)}));const result=await fresh().satellites(dir,{bootstrapFile});assert.ok(result.ok&&result.bootstrap&&result.partial);assert.equal(result.data[0].NORAD_CAT_ID,'25544');assert.equal(result.retryAfter,900);}finally{global.fetch=old;fs.rmSync(dir,{recursive:true,force:true});}});
test('HTTP 503 preserves valid dated elements and persists at least fifteen minutes of backoff',async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'airview-backoff-')),old=global.fetch;let calls=0;global.fetch=async()=>{calls++;return {ok:false,status:503,headers:new Headers()};};try{fs.writeFileSync(path.join(dir,'satellites.json'),JSON.stringify({fetchedAt:Date.now()-3*3600000,data:require('../src/catalog.cjs').parseCatalog(csv)}));const options={bootstrapFile:path.join(dir,'none')},r=await fresh().satellites(dir,options);assert.ok(r.ok&&r.stale);assert.ok(r.retryAfter>=899);const next=JSON.parse(fs.readFileSync(path.join(dir,'satellite-next.json'),'utf8')).next;assert.ok(next-Date.now()>890000);await fresh().satellites(dir,options);assert.equal(calls,1);}finally{global.fetch=old;fs.rmSync(dir,{recursive:true,force:true});}});
test('metadata and airport boards reject user-controlled URLs',async()=>{let calls=0;const old=global.fetch;global.fetch=async()=>{calls++;throw Error('unexpected');};try{const api=fresh();assert.equal((await api.metadata({id:'../../secret'})).ok,false);assert.equal((await api.airportBoard({airport:'https://invalid.example'})).ok,false);assert.equal(calls,0);}finally{global.fetch=old;}});

test('identity lookups recover after an outage, keep successes and accept unknown aircraft',async t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-01T12:00:00Z')});const old=global.fetch,calls=[];let down=true;
 global.fetch=async url=>{calls.push(url);if(url.includes('/callsign/'))return new Response('',{status:404});if(down)throw Error('offline');return Response.json({response:{aircraft:{registration:'HB-TEST'}}});};
 try{const api=fresh(),query={id:'abc123',callsign:'TEST1'},first=await api.metadata(query);assert.equal(first.aircraft,null);assert.equal(first.retryAfter,300);
  await api.metadata(query);assert.equal(calls.length,2);
  down=false;t.mock.timers.tick(301000);const second=await api.metadata(query);assert.equal(second.aircraft.registration,'HB-TEST');assert.equal(second.retryAfter,0);assert.equal(calls.length,3);
  t.mock.timers.tick(3600000);await api.metadata(query);assert.equal(calls.length,3);
 }finally{global.fetch=old;}
});
test('airport boards retry after a refusal and treat 404 as an empty day',async t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-01T12:00:00Z')});const old=global.fetch;let calls=0,status=429;
 global.fetch=async()=>{calls++;return new Response('',{status});};
 try{const api=fresh(),query={airport:'LSGG',direction:'arrival'};assert.equal((await api.airportBoard(query)).ok,false);await api.airportBoard(query);assert.equal(calls,1);
  status=404;t.mock.timers.tick(901000);const board=await api.airportBoard(query);assert.equal(board.ok,true);assert.deepEqual(board.flights,[]);assert.equal(calls,2);
 }finally{global.fetch=old;}
});
test('a complete cache older than thirty days does not block the independent fallback',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'airview-expired-')),old=global.fetch,item={satelliteId:25544,name:'ISS',line1:'1 25544U 98067A   26322.17301694  .00012098  00000+0  22375-3 0  9997',line2:'2 25544  51.6317 258.0725 0007376  38.4804 321.6709 15.49450921595629'};
 global.fetch=async url=>url.includes('celestrak')?new Response('',{status:503}):Response.json({totalItems:1,member:[item]});
 try{fs.writeFileSync(path.join(dir,'satellites.json'),JSON.stringify({fetchedAt:Date.now()-31*86400000,data:require('../src/catalog.cjs').parseCatalog(csv)}));const result=await fresh().satellites(dir,{bootstrapFile:path.join(dir,'none')});assert.equal(result.ok,true);assert.equal(result.partial,true);assert.equal(result.data.length,1);}finally{global.fetch=old;fs.rmSync(dir,{recursive:true,force:true});}
});
