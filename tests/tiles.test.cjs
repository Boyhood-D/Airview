const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const maps=require('../src/map-data.cjs'),{createProjection}=require('../src/render-engine.cjs');
test('a very large window keeps every visible tile and stops requesting',async()=>{
 let now=0,requests=0;const timers=[],label={textContent:''},projection=createProjection([46.8,8.2],10,3840,2160),ctx={drawImage(){}};
 const context={window:{AirviewMapData:maps,AirviewMap:{projection:()=>projection,dirty(){}},radar:{mapTile:async()=>{if(++requests>1000)throw Error('endless requests');return {ok:true,mime:'image/png',base64:''};}}},document:{hidden:false,getElementById:()=>label,addEventListener(){}},performance:{now:()=>now},Image:class{decode(){return Promise.resolve();}},setTimeout:fn=>timers.push(fn),clearTimeout(){},setInterval(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../src/tiles.js'),'utf8'),context);
 const tiles=context.window.AirviewTiles,wanted=maps.visibleTiles(projection,'streets').length;assert.ok(wanted>128);
 for(let i=0;i<4;i++){tiles.draw(ctx,'streets');now+=1000;while(timers.length)timers.shift()();for(let k=0;k<2000;k++)await Promise.resolve();}
 assert.equal(requests,wanted);assert.equal(label.textContent,maps.providers.streets.note);
 label.textContent='Bundled global view';tiles.draw(ctx,'streets');assert.equal(label.textContent,maps.providers.streets.note);
});
