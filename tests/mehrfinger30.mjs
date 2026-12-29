// Chromium routes touchscreen input, performs hit testing and owns pointer capture.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
assert.equal(BROWSER,'chromium');
const browser=await starten(createRequire(import.meta.url)('playwright'));
const dir=process.env.AARE_BELEGE,errors=[];
if(dir)mkdirSync(dir,{recursive:true});
try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:375,height:667}});
 page.setDefaultTimeout(120000);await page.addInitScript(vorbereiten);
 page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())});
 page.on('pageerror',e=>errors.push(e.message));
 const session=await page.context().newCDPSession(page);
 const touch=(type,touchPoints=[])=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
 const press=async p=>{for(let i=1;i<=3;i++)await touch('touchStart',p.slice(0,i))};
 const points=practice=>page.evaluate(practice=>{
  const ids=practice?['left17','right17','third30']:['apPad','apCam','leap'];
  return ids.map((id,i)=>{
   const el=document.getElementById(id),r=el.getBoundingClientRect();
   const x=r.x+r.width*(i===1&&!practice ? .82 : .5),y=r.y+r.height*(i===0||practice&&i===1 ? .18 : .5);
   if(!el.contains(document.elementFromPoint(x,y)))throw Error(id+' verdeckt '+[x,y,document.elementFromPoint(x,y)?.outerHTML.slice(0,80)]);
   return {id:i+1,x,y}
  })
 },practice);
 // CDP may acknowledge cancellation before the renderer receives the last pointercancel.
 const awaitEvent=async(event,base)=>{
  await page.waitForFunction(([type,count])=>window.trace30.filter(e=>e.type===type).length>=count+3,[event,base],{polling:15,timeout:5000})
 };
 const release=async cancel=>{
  const type=cancel?'pointercancel':'pointerup';
  const base=await page.evaluate(t=>window.trace30.filter(e=>e.type===t).length,type);
  await touch(cancel?'touchCancel':'touchEnd');await awaitEvent(type,base)
 };
 const status=()=>page.evaluate(()=>document.getElementById('status17').dataset.step);
 const game=()=>page.evaluate(()=>{const {air,yaw,hero,sticks,held}=probe();return {air,yaw,speed:hero.speed,sticks,held}});
 console.log(browser.version());
 for(const [width,height] of [[375,667],[667,375],[320,568],[568,320],[390,844]]){
  await page.setViewportSize({width,height});await page.goto(FILE,{timeout:process.env.AARE_LANGSAM==='1'?120000:30000});
  await page.evaluate(()=>{
   window.trace30=[];
   for(const type of ['pointerdown','pointercancel','pointerup'])document.addEventListener(type,e=>{
    window.trace30.push({type,id:e.pointerId,trusted:e.isTrusted});
    if(type!=='pointerdown')queueMicrotask(()=>{window.trace30.at(-1).state=probe().held})
   });
   qa.act('p');document.getElementById('tab1').click();document.getElementById('practice17').open=true});
  await page.waitForTimeout(400);
  await page.evaluate(()=>document.querySelector('.pads17').scrollIntoView({block:'center',behavior:'instant'}));
  const p=await points(true);
  await press(p);assert.equal(await status(),'held');
  if(dir)await page.screenshot({path:dir+'/drei-'+width+'.png',animations:'disabled'});
  await release(true);assert.equal(await status(),'abort');
  await press(p);await release(false);assert.equal(await status(),'three');
  await page.evaluate(()=>{document.getElementById('apGo').click();qa.dogMode('keine');qa.here(-70,185);qa.aim(0);qa.run(5)});
  await page.waitForTimeout(260);
  const q=await points(false),a=await game();
  await press(q);await page.evaluate(()=>qa.run(6));
  const b=await game();await release(false);const c=await game();
  await press(q);await release(true);const d=await game();
  const trace=await page.evaluate(()=>window.trace30);
  console.log(width,height,JSON.stringify({a,b,c,d,trace}));
  assert.equal(trace.length,24);assert.ok(trace.every(v=>v.trusted));
  for(const i of [17,23])assert.deepEqual(trace[i].state,[false,false]);
  assert.deepEqual(b.held,[true,true]);assert.ok(!a.air&&b.air&&b.speed>0&&Math.abs(b.yaw-a.yaw)>.001);
  for(const v of [c,d]){assert.deepEqual(v.held,[false,false]);assert.ok(v.sticks.every(x=>x===0))}
  // Repeat in step mode. The game still receives three simultaneous
  // contacts. Only a clean release, never a cancellation, commits a turn.
  await page.evaluate(()=>{
   qa.act('p');document.getElementById('tab1').click();
   const mode=document.getElementById('ring35');mode.value='touch';mode.dispatchEvent(new Event('change'));
   const el=document.getElementById('blick32');el.value='30';el.dispatchEvent(new Event('change'));
   document.getElementById('apGo').click();qa.here(-70,185);qa.aim(0);qa.run(5)
  });
  await page.waitForTimeout(260);
  const taps=await points(false);
  const visible=()=>page.evaluate(()=>getComputedStyle(document.querySelector('#apCam .dial')).visibility);
  assert.equal(await visible(),'hidden');
  if(dir&&width===375)await page.screenshot({path:dir+'/ruhig.png'});
  await press(taps);assert.equal(await visible(),'visible');await page.evaluate(()=>qa.run(8));
  const preview=()=>page.evaluate(()=>document.getElementById('apCam').dataset.blick||'');
  const hold=await game();assert.equal(await preview(),'→ 30°');
  if(dir&&width===375)await page.screenshot({path:dir+'/blick-aktiv.png'});
  await release(true);const stop=await game();assert.equal(await visible(),'hidden');assert.equal(await preview(),'');
  await press(taps);await release(false);const step=await game();
  const end=await page.evaluate(()=>window.trace30.slice(24));
  assert.ok(end.length===12&&end.every(e=>e.trusted));
  assert.ok(Math.abs(hold.yaw)<1e-7&&Math.abs(stop.yaw)<1e-7&&Math.abs(step.yaw-Math.PI/6)<1e-7);
  assert.deepEqual(step.held,[false,false]);
  console.log('Blick',width,height,hold.yaw,stop.yaw,step.yaw);
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
