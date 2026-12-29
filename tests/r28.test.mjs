import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const sha=()=>createHash('sha256').update(readFileSync(fileURLToPath(FILE))).digest('hex');
let browser,page; const errors=[],initial=sha(),dir=process.env.AARE_BELEGE;
before(async()=>{
 browser=await starten(createRequire(import.meta.url)('playwright'));
 page=await browser.newPage({hasTouch:true,viewport:{width:375,height:667}});
 page.setDefaultTimeout(180000);
 await page.addInitScript(vorbereiten);
 page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())});
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(FILE);
 console.log(BROWSER,browser.version(),initial);
 if(dir)mkdirSync(dir,{recursive:true});
});
after(async()=>{await browser?.close();assert.equal(sha(),initial);assert.deepEqual(errors,[])});
test('Padwechsel und Loslassen',async()=>{
 const a=await page.evaluate(()=>{
  const out={},id=s=>document.getElementById(s);
  const pad={connected:true,index:0,id:'P',mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]};
  const key=(i,on)=>pad.buttons[i].pressed=on;
  let slots=[pad];navigator.getGamepads=()=>slots;
  qa.dogMode('keine');qa.here(-70,185);qa.aim(0);qa.run(3);
  key(13,true);qa.run(1);key(13,false);qa.run(10);
  out.before=qa.hero().speed;
  const drop=()=>{const e=new Event('gamepaddisconnected');Object.defineProperty(e,'gamepad',{value:pad});dispatchEvent(e)};
  slots=[];drop();qa.run(25);out.after=qa.hero().speed;
  slots=[pad];qa.run(4);
  const old=probe().isCat;key(8,true);drop();qa.run(4);out.same=probe().isCat===old;
  key(8,false);qa.run(2);key(8,true);qa.run(1);out.resumed=probe().isCat!==old;
  key(8,false);qa.run(3);
  id('apMenu').click();id('tab1').click();frame();
  slots=[];frame();key(9,true);slots=[pad];frame();out.menu=probe().dlg;
  key(9,false);frame();key(9,true);frame();out.closed=!probe().dlg;key(9,false);
  if(probe().dlg)id('apGo').click();
  qa.run(3);qa.here(-70,185);qa.aim(0);qa.act('b');qa.run(8);slots=[];qa.run(10);
  out.keyboard=qa.hero().speed;qa.act('b');qa.run(30);
  slots=[pad];qa.run(2);pad.connected=false;key(8,true);const was=probe().isCat;qa.run(3);out.disconnected=probe().isCat===was;
  key(8,false);slots=[];qa.run(3);return out
 });
 console.log('Eingabe',JSON.stringify(a));
 assert.ok(a.before>1&&a.after<.1&&a.same&&a.resumed&&a.menu&&a.closed&&a.keyboard>1&&a.disconnected)
});
test('Langer Lauf, Ruecksetzen, Begrenzung',async()=>{
 const x=await page.evaluate(()=>{
  if(probe().dlg)document.getElementById('apGo').click();
  const series=[16,16,16,16,21,34,51,101,251,500];
  qa.resetTimes();for(let i=0;i<400;i++)for(const ms of series)qa.timeSample(ms);
  for(let i=0;i<3600;i++)qa.timeSample(16);
  for(const t of [0,-1,NaN,Infinity])qa.timeSample(t);
  const r=qa.reportTimes();document.getElementById('apMenu').click();document.getElementById('tab2').click();
  const panel=document.getElementById('apTimes');panel.closest('details').open=true;
  return {frames:r.frames,window:r.windowSize,over:r.over50Window,run:r.session28,old:r.over250ms,summary:panel.textContent}
 });
 console.log('Zeit',JSON.stringify(x));assert.equal(x.frames,7600);assert.equal(x.over,0);assert.equal(x.old,800);
 assert.equal(x.run.over50,1600);assert.deepEqual(x.run.bins,[5200,0,400,400,400,400,800]);
 assert.equal(x.run.peakMs,500);assert.equal(x.run.maxStreak50,4);
 const narrow=await page.evaluate(()=>{
   const s=document.getElementById('sheet2'),e=document.getElementById('lauf28');
   e.scrollIntoView({block:'center',behavior:'instant'});
   return [s.scrollWidth-s.clientWidth,e.scrollWidth-e.clientWidth,e.innerText]
 });
 assert.ok(narrow[0]<=1&&narrow[1]<=1);assert.match(narrow[2],/1.?600/);
 if(dir)await page.screenshot({path:dir+'/'+BROWSER+'-375.png'});
 const saved=await page.evaluate(()=>{
  const q=qa.reportTimes();document.getElementById('apClearTime').click();
  return [q,qa.reportTimes()]
 });
 assert.equal(saved[0].session28.over50,1600);assert.equal(saved[1].session28.over50,0);
 assert.equal(saved[1].frames,0);assert.equal(saved[1].session28.peakMs,null);
 if(dir)writeFileSync(dir+'/'+BROWSER+'-7600.json',JSON.stringify(saved[0])+'\n')
});

test('Pausengrenze, Export und Abbruch',async()=>{
 const click=s=>page.evaluate(s=>document.getElementById(s).click(),s);
 const data=await page.evaluate(()=>{
  const id=s=>document.getElementById(s);
  if(!probe().dlg)id('apMenu').click();
  id('apClearTime').click();id('apGo').click();
  qa.timeSample(55);qa.timeSample(57);id('apMenu').click();id('apGo').click();qa.timeSample(80);
  const split=qa.reportTimes();id('apMenu').click();
  id('apDuration').value='60';id('apTrialStart').click();
  for(let t=0;t<6010;t++)qa.timeSample(10);
  const snapshot=qa.snapshot10();
  id('apMenu').click();id('tab2').click();return [split.session28.maxStreak50,snapshot.frames,snapshot.trial.complete,snapshot.session28.bins,qa.reportTimes().frames]
 });
 assert.deepEqual(data,[2,6000,true,[6000,0,0,0,0,0,0],6010]);
 async function exportRun(suffix){
  const wait=page.waitForEvent('download');await click('allTimes16');
  const dl=await wait,buf=readFileSync(await dl.path());const r=JSON.parse(buf);
  assert.equal(r.fullIntervalsMs.length,r.frames);
  if(dir)writeFileSync(dir+'/'+BROWSER+'-'+suffix+'.json',buf);
  await dl.delete();return r
 }
 const done=await exportRun('fertig');assert.ok(done.trial.complete);assert.equal(done.frames,6000);
 await click('apTrialStart');
 await page.evaluate(()=>{
  for(const x of [16,20,50,50.01,99,100,100.01,250,250.01])qa.timeSample(x);
  document.getElementById('apMenu').click()
 });
 const part=await exportRun('abbruch');assert.equal(part.trial.complete,false);
 assert.deepEqual([part.frames,part.session28.over50,part.session28.over100,part.session28.over250],[9,6,3,1]);
 await click('apPurge');
 assert.deepEqual(await page.evaluate(()=>[qa.snapshot10(),qa.reportTimes().frames,document.getElementById('allTimes16').disabled,document.getElementById('lauf28').hidden]),[null,0,true,true]);
 await click('apGo')
});
test('Neutrale Sticks, anderer Slot und abgebrochene Neubelegung',async()=>{
 const result=await page.evaluate(()=>{
  const out={},id=s=>document.getElementById(s);
  if(probe().dlg)id('apGo').click();
  const make=i=>({connected:true,index:i,id:'P'+i,mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]});
  const a=make(0),b=make(1);let slots=[a];navigator.getGamepads=()=>slots;
  qa.here(-70,185);qa.aim(0);qa.run(5);a.buttons[13].pressed=true;qa.run(1);a.buttons[13].pressed=false;qa.run(8);
  const evt=new Event('gamepaddisconnected');Object.defineProperty(evt,'gamepad',{value:b});dispatchEvent(evt);qa.run(5);
  out.other=qa.hero().speed>1;
  slots=[null,b];b.axes[1]=-1;qa.run(35);out.held=qa.hero().speed<.1;
  b.axes[1]=0;qa.run(2);b.axes[1]=-1;qa.run(16);out.own=qa.hero().speed>1;
  b.axes[1]=0;qa.run(20);id('apMenu').click();id('tab1').click();frame();
  const before=Array.from(qa.padOf20);
  document.querySelector('[data-pad="e"]').click();frame();slots=[];frame();
  b.buttons[7].pressed=true;slots=[b];frame();b.buttons[7].pressed=false;frame();
  out.mapping=JSON.stringify(before)===JSON.stringify(Array.from(qa.padOf20));
  out.notice=id('padNote20').textContent;id('apGo').click();slots=[];qa.run(1);return out
 });
 assert.ok(result.other&&result.held&&result.own&&result.mapping,JSON.stringify(result));
 assert.match(result.notice,/getrennt/)
});
test('Spieluhr am Sekundenrand und nach einer Pause',async()=>{
 const steps=await page.evaluate(()=>{
  if(probe().dlg)document.getElementById('apGo').click();
  qa.resetTimes();
  const t=probe().clock,read=()=>Math.round((probe().clock-t)*60);
  const out=[0,10,10,9,NaN,-3,Infinity,100,5100,5110,5120].map(ms=>{tick(ms);return read()});
  const rr=qa.reportTimes();
  document.getElementById('apMenu').click();tick(6200);document.getElementById('apGo').click();
  tick(7000);tick(7015);return [out,read(),rr.intervalsMs,rr.discardedMs]
 });
 console.log('Uhr',JSON.stringify(steps));
 assert.deepEqual(steps,[[1,1,1,1,1,1,1,7,14,14,15],16,[10,90,5000,10,10],4883]);
});
