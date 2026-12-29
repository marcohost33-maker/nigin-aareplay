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
test('Drei Kontakte und Abbruch im Uebungsfeld',async()=>{
 const r=await page.evaluate(()=>{
  const el=s=>document.getElementById(s),q=()=>el('status17').dataset.step;
  if(!probe().dlg)qa.act('p');
  el('tab1').click();el('practice17').open=true;
  const a=['left17','right17','third30'].map(el),ptr=new Map();
  for(const b of a){
   b.setPointerCapture=id=>ptr.set(id,b);
   b.hasPointerCapture=id=>ptr.get(id)===b;
   b.releasePointerCapture=id=>ptr.delete(id)
  }
  const send=(i,t='pointerdown',id=i+1,kind='touch')=>{
   const b=a[i],r=b.getBoundingClientRect();
   b.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:kind,buttons:t==='pointerdown'?1:0,button:0,clientX:r.x+r.width/2,clientY:r.y+3,bubbles:true,cancelable:true}))
  };
  const start=()=>{send(0);send(1)},up=i=>send(i,'pointerup');
  const ok=[],aborted=[],clock=probe().clock;
  start();up(1);up(0);const two=q();
  start();send(2,'pointerdown',1);const same=q();send(2,'pointerdown',5,'mouse');const mouse=q();up(0);up(1);
  for(const seq of [[0,1,2],[0,2,1],[1,2,0],[1,0,2],[2,0,1],[2,1,0]]){
   start();send(2);const x=[q()];for(const i of seq){up(i);x.push(q())}ok.push(x)
  }
  for(const event of ['pointercancel','lostpointercapture'])for(const i of [0,1,2]){
   start();send(2);ptr.delete(i+1);send(i,event);aborted.push([q(),ptr.size]);
   up(1);up(0);up(2)
  }
  start();send(2);el('tab2').click();const left=[q(),ptr.size];el('tab1').click();
  start();send(2);up(2);up(0);up(1);
  for(const b of a)for(const k of ['setPointerCapture','hasPointerCapture','releasePointerCapture'])delete b[k];
  el('third30').scrollIntoView({block:'center',behavior:'instant'});
  return {two,same,mouse,ok,aborted,left,paused:probe().clock===clock&&probe().dlg,overflow:el('sheet1').scrollWidth-el('sheet1').clientWidth}
 });
 console.log('Kontakte',JSON.stringify(r));
 assert.equal(r.two,'ok');assert.equal(r.same,'release');assert.equal(r.mouse,'release');
 for(const x of r.ok)assert.deepEqual(x,['held','held','held','three']);
 for(const x of r.aborted)assert.deepEqual(x,['abort',0]);
 assert.deepEqual(r.left,['idle',0]);assert.ok(r.paused&&r.overflow<=1);
 if(dir)await page.screenshot({path:dir+'/'+BROWSER+'-kontakt.png'})
});
test('Geraetevergleich behält die erste vollstaendige Messung', {timeout:process.env.AARE_LANGSAM==='1'?900000:240000},async()=>{
 if(process.env.AARE_KLEIN==='1'){
  await page.setViewportSize({width:320,height:240});
  await page.evaluate(()=>{
   const r=document.getElementById('apRes');r.value='.72';r.dispatchEvent(new Event('change'))
  });
 }
 if(process.env.AARE_MODUS)await page.evaluate(m=>window.only31=m,process.env.AARE_MODUS);
 const probeRun=async(action)=>page.evaluate(action=>{
  const id=s=>document.getElementById(s);
  if(!probe().dlg)qa.act('p');id('tab2').click();
  if(action==='a'&&window.only31)id('mode31').value=window.only31;
  if(action==='change'){const sun=id('apSun');sun.selectedIndex=(sun.selectedIndex+1)%sun.options.length;sun.dispatchEvent(new Event('change'))}
  qa.span20(.01);id('start20').click();
  if(action==='break')id('stop20').click();
  // Drive the testing clock deterministically. Actual render calls and readback still execute.
  const old=performance.now;let v=80000;
  try{performance.now=()=>v+=action==='b'?24:16;
   for(let i=0;i<280&&!id('check20').hidden;i++)frame()
  }finally{performance.now=old}
  id('pair30').scrollIntoView({block:'start',behavior:'instant'});
  return {done:probe().dlg&&id('check20').hidden,msg:id('message30').textContent,rows:id('rows30').querySelectorAll('div').length,save:!id('save30').disabled,replace:!id('use30').disabled,wide:id('sheet2').scrollWidth-id('sheet2').clientWidth}
 },action);
 async function download(tag){
  const wait=page.waitForEvent('download');await page.evaluate(()=>document.getElementById('save30').click());
  const item=await wait,buf=readFileSync(await item.path());await item.delete();
  if(dir)writeFileSync(dir+'/'+BROWSER+'-'+tag+'.json',buf);return JSON.parse(buf)
 }
 const a=await probeRun('a');console.log('A',JSON.stringify(a));assert.ok(a.done&&a.save&&!a.replace&&!a.rows);
 const one=await download('basis');assert.equal(one.schema,'aareplay.device.v2');
 if(process.env.AARE_MODUS)assert.equal(one.first.profile.scope,process.env.AARE_MODUS);assert.equal(one.second,null);
 const abort=await probeRun('break');assert.ok(!abort.save&&!abort.replace&&!abort.rows);assert.match(abort.msg,/bleibt/);
 const b=await probeRun('b');console.log('B',JSON.stringify(b));assert.ok(b.done&&b.save&&b.replace&&[3,9].includes(b.rows)&&b.wide<=1);
 const two=await download('paar');assert.deepEqual(two.first,one.first);assert.equal(two.comparison.rows.length,b.rows);assert.equal(two.comparison.reason,'');
 if(dir)await page.screenshot({animations:'disabled',path:dir+'/'+BROWSER+'-vergleich.png'});
 const d=await probeRun('change');assert.match(d.msg,/Licht/);assert.equal(d.rows,0);
 const diff=await download('licht');assert.deepEqual(diff.first,one.first);assert.deepEqual(diff.comparison,{reason:'Licht',rows:[]});
 await page.evaluate(()=>document.getElementById('use30').click());
 const swap=await download('wechsel');assert.deepEqual(swap.first,diff.second);assert.equal(swap.second,null);
 assert.deepEqual(await page.evaluate(()=>{
  const id=s=>document.getElementById(s);id('clear30').click();return [id('result20').hidden,id('text20').value,id('save30').disabled,id('rows30').childElementCount]
 }),[true,'',true,0])
});
