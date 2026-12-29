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
test('Menue wartet auf die erste Neutralstellung',async()=>{
 const data=await page.evaluate(()=>{
  const id=s=>document.getElementById(s);
  const pad={mapping:'standard',connected:true,id:'P',index:0,buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,1,0,0]};
  navigator.getGamepads=()=>[pad];
  if(!probe().dlg)qa.act('p');id('tab0').focus();
  const focus=()=>document.activeElement.id;
  const a=focus();frame();frame();const b=focus();
  pad.axes[1]=0;frame();pad.axes[1]=1;frame();const c=focus();
  pad.axes[1]=0;frame();id('apGo').click();qa.run(2);
  pad.axes[1]=1;qa.act('p');id('tab0').focus();frame();const d=focus();
  navigator.getGamepads=()=>[];frame();id('apGo').click();
  return [a,b,c,d]
 });
 console.log('Fokus',data);
 assert.equal(data[0],'tab0');assert.equal(data[1],data[0]);assert.notEqual(data[2],data[0]);assert.equal(data[3],data[0])
});
test('Verlorene linke Maustaste beendet die Pointerbewegung',async()=>{
 const r=await page.evaluate(()=>{
  const el=document.getElementById('apPad');if(!document.getElementById('apHud').classList.contains('touch'))document.getElementById('apTouch').click();
  const b=el.getBoundingClientRect(),p={pointerId:81,pointerType:'mouse',buttons:1,button:0,clientX:b.x+b.width/2,clientY:b.y+1,preventDefault(){}};
  const before=el.setPointerCapture;el.setPointerCapture=()=>{};
  el.onpointerdown(p);const start=probe().held[0];
  el.onpointermove({...p,pointerId:82,buttons:0});const other=probe().held[0];
  el.onpointermove({...p,buttons:0});const stopped=probe().held[0],value=probe().sticks.slice(0,2);
  el.onpointercancel({...p,type:'pointercancel'});el.setPointerCapture=before;return [start,other,stopped,value]
 });
 console.log('Taste',r);assert.deepEqual(r,[true,true,false,[0,0]])
});
test('Vorsprung fuer beide Tiere, auch bei ausgeschalteter Jagd',async()=>{
 const x=await page.evaluate(()=>{
  const id=s=>document.getElementById(s),set=(k,v)=>{id(k).value=v;id(k).dispatchEvent(new Event('change'))};
  if(!probe().dlg)qa.act('p');id('tab2').click();
  const rows=[];
  for(const mode of ['wach','scharf','sanft','zahm','keine','wach']){
   set('hunde23',mode);
   for(const e of [0,.5,1]){
    if(!id('vorlauf26').disabled)set('vorlauf26',String(e));
    rows.push([mode,e,id('hilfe29')?.textContent??'',id('vorlauf26').disabled])
   }
  }
  set('vorlauf26','0.5');
  id('hilfe29')?.scrollIntoView({block:'center',behavior:'instant'});
  return [rows,id('sheet2').scrollWidth-id('sheet2').clientWidth]
 });
 if(dir)await page.screenshot({path:dir+'/'+BROWSER+'-vorsprung.png'});
 await page.evaluate(()=>document.getElementById('apGo').click());
 for(const [mode,e,s,off] of x[0]){
  const peaceful=['zahm','keine'].includes(mode);assert.equal(off,peaceful);
  if(peaceful){assert.match(s,/Keine Jagd/);continue}
  for(const [name,base] of [['Nigin',.85],['Digi Cat',.95]]){
   const v=(base*(mode==='scharf'?.6:1)+e).toFixed(2).replace('.',',');assert.ok(s.includes(name+' '+v),s)
  }
 }
 assert.ok(x[1]<=1)
});
test('Zeitanteil und Anteil der Intervalle bleiben getrennt',async()=>{
 const r=await page.evaluate(()=>{
  const id=s=>document.getElementById(s);
  if(!probe().dlg)qa.act('p');id('tab2').click();id('apDuration').value='60';id('apTrialStart').click();
  for(const v of [34,34.1,50,50.1,300])qa.timeSample(v);
  qa.act('p');const a=qa.snapshot10().trial;
  id('apTrialStart').click();qa.timeSample(60000);qa.act('p');
  const b=qa.snapshot10().trial,note=id('apTrialNote').textContent;
  id('apTrialStart').click();for(let i=0;i<3000;i++)qa.timeSample(20);
  // One minute is normally complete by this point.
  const c=qa.snapshot10().trial;qa.act('p');id('apPurge').click();id('apGo').click();
  return [a.quality29,b.quality29,note,c.quality29]
 });
 assert.deepEqual(r[0],{stop:'interrupted',over34:4,over50:2,lateMs:350.1,sparseMinutes:1});
 assert.equal(r[1].sparseMinutes,1);assert.match(r[2],/weniger als 600/);assert.equal(r[3].stop,'target');assert.equal(r[3].sparseMinutes,0)
});
