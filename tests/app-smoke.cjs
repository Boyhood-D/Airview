/* Starts the real application with synthetic providers: no public API is contacted.
   Run with npm run build && npm run test:app. Data stay in a temporary folder. */
'use strict';
if(!process.versions.electron){
 const fs=require('node:fs'),dir=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'airview-smoke-'));
 const result=require('node:child_process').spawnSync(require('electron'),[__filename],{stdio:'inherit',env:{...process.env,AIRVIEW_SMOKE_DIR:dir}});
 fs.rmSync(dir,{recursive:true,force:true,maxRetries:10,retryDelay:200});process.exit(result.status??1);
}
const {app,ipcMain}=require('electron'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=process.env.AIRVIEW_SMOKE_DIR,errors=[],wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
app.getAppPath=()=>dir;app.commandLine.appendSwitch('disable-features','CalculateNativeWinOcclusion');
const satellites=['25544','20580','43013'].map((id,i)=>({OBJECT_NAME:'OBJECT '+id,OBJECT_ID:'2000-00'+i+'A',NORAD_CAT_ID:id,EPOCH:new Date().toISOString(),MEAN_MOTION:15.5-i,ECCENTRICITY:.001,INCLINATION:51.6,RA_OF_ASC_NODE:100*i,ARG_OF_PERICENTER:0,MEAN_ANOMALY:0,BSTAR:0,MEAN_MOTION_DOT:0,MEAN_MOTION_DDOT:0,EPHEMERIS_TYPE:0,CLASSIFICATION_TYPE:'U',ELEMENT_SET_NO:999,REV_AT_EPOCH:1}));
let catalogue=satellites;
global.fetch=async address=>{const url=new URL(address),time=Math.floor(Date.now()/1000);
 if(url.pathname.endsWith('/states/all'))return Response.json({time,states:Array.from({length:300},(_,i)=>[(i+1).toString(16).padStart(6,'0'),i?'TEST'+i:'<img src=x>','Test',time,time,i-150,i%100-50,9000,false,200,90,0,null,null,'1000',false,0,0])});
 if(url.hostname==='api.adsb.lol')return Response.json({ac:[]});
 if(url.hostname==='tile.openstreetmap.org')return new Response(fs.readFileSync(path.join(__dirname,'../assets/icon.png')),{headers:{'content-type':'image/png'}});
 return new Response('',{status:404});
};
async function run(win){
 const js=code=>win.webContents.executeJavaScript(code,true),key=async keyCode=>{win.webContents.sendInputEvent({type:'keyDown',keyCode});const char={Space:' ',Enter:'\r'}[keyCode];if(char)win.webContents.sendInputEvent({type:'char',keyCode:char});win.webContents.sendInputEvent({type:'keyUp',keyCode});await wait(250);};
 const until=async(code,label)=>{for(let i=0;i<100;i++){if(await js(code))return;await wait(100);}assert.fail('Timed out: '+label);};
 await until("!document.getElementById('boot-screen')&&document.querySelectorAll('.aircraft-row').length>0",'first report');
 assert.equal(await js("document.getElementById('app-version').textContent"),'v'+require('../package.json').version+' · WINDOWS');
 assert.equal(await js("document.querySelectorAll('.aircraft-row img').length"),0,'provider text is escaped');
 // Keyboard: selecting keeps focus, and Space activates the focused button instead of pausing.
 await js("document.querySelector('.aircraft-row').focus()");await key('Enter');
 assert.equal(await js("document.activeElement.classList.contains('aircraft-row')&&!document.getElementById('detail').hidden"),true,'focus survives selection');
 await js("document.getElementById('layers-toggle').focus()");await key('Space');
 assert.deepEqual(await js("[document.getElementById('layers-panel').hidden,AirviewMap.getState().paused]"),[false,false],'Space activates a focused button');
 await js("document.getElementById('layers-close').click();document.activeElement.blur()");await key('Space');assert.equal(await js('AirviewMap.getState().paused'),true);await key('Space');
 await js("document.getElementById('fullscreen').click()");await until('!!document.fullscreenElement','full screen');await js('document.exitFullscreen()');await until('!document.fullscreenElement','window restored');
 // The bundled minimal map is not the NASA image.
 await js("{const b=document.getElementById('basemap');b.value='map';b.dispatchEvent(new Event('change'));}");assert.equal(await js("airviewLayers.background(document.createElement('canvas').getContext('2d'))"),false);
 await js("{const p=document.getElementById('provider');p.value='opensky';p.dispatchEvent(new Event('change'));}");
 const center=await js('AirviewMap.getState().settings.center');
 // Space: the selected object survives a catalogue refresh that reorders the rows.
 await js("document.getElementById('nav-space').click()");await until('!!AirviewSatellites.position(0)','satellite positions');
 await js("document.getElementById('space-iss').click()");assert.equal(await js("document.querySelector('#detail h2').textContent"),'OBJECT 25544');
 await js("document.querySelector('[data-extra=sat-center]').click()");assert.deepEqual(await js('AirviewMap.getState().settings.center'),center,'the globe does not move the flight map');
 catalogue=[...satellites].reverse();await js('AirviewSatellites.load(true)');await until('!!AirviewSatellites.position(0)','refreshed positions');
 assert.equal(await js('AirviewSatellites.state().selection.index'),2);assert.equal(await js("document.querySelector('#detail h2').textContent"),'OBJECT 25544');
 assert.equal(await js("(()=>{document.getElementById('space-plus').click();const c=document.getElementById('globe-canvas');return c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data[3];})()"),255,'zoom does not blank the globe');
 await js("document.getElementById('space-overview').click()");assert.equal(await js("document.getElementById('detail').hidden"),true,'overview closes the card');
 await js("document.getElementById('nav-flights').click()");await wait(800);
 win.webContents.reload();await wait(500);await until("window.AirviewMap?.ready",'restart');assert.equal(await js('AirviewMap.getState().settings.provider'),'opensky','traffic source is remembered');
 assert.deepEqual(errors,[]);
}
app.on('browser-window-created',(_event,win)=>{
 win.webContents.on('console-message',details=>{if(details.level==='error')errors.push(details.message);});
 win.webContents.once('did-finish-load',()=>{ipcMain.removeHandler('satellites');ipcMain.handle('satellites',()=>({ok:true,data:catalogue,retryAfter:7200}));
  run(win).then(()=>{console.log('Application smoke test passed.');return 0;},error=>{console.error(error,errors);return 1;}).then(code=>app.exit(code));});
});
setTimeout(()=>{console.error('Smoke test timed out.',errors);app.exit(1);},90000);
require('../src/main.cjs');
