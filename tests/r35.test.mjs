import {test} from 'node:test';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FILE,vorbereiten,starten,BROWSER,gang} from './messen.mjs';
test('Pfotenwechsel und reduziertes Blickfeld',{timeout:360000},async()=>{
 const b=await starten(createRequire(import.meta.url)('playwright')),errors=[];
 try{
  const page=await b.newPage({viewport:{width:375,height:667},hasTouch:true});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(vorbereiten);page.setDefaultTimeout(120000);await page.goto(FILE);
  const mode=await page.evaluate(()=>{
   const id=s=>document.getElementById(s);
   const e=id('apCam'),r=e.getBoundingClientRect(),c=new Set();
   const visible=()=>getComputedStyle(e.querySelector('.dial')).visibility;
   const first=visible();
   qa.dogMode('keine');if(!probe().isCat)qa.act('x');
   const t=qa.talente;t.set(null,1);
   for(let k=4;k<10;k++)if(!t.plus(1,2,1))throw Error('Talent');
   qa.act('p');id('tab1').click();
   const set=(k,v)=>{id(k).value=v;id(k).dispatchEvent(new Event('change'))};
   set('ring35','touch');set('blick32','30');id('apGo').click();
   e.setPointerCapture=i=>c.add(i);e.hasPointerCapture=i=>c.has(i);e.releasePointerCapture=i=>c.delete(i);
   const u=e.getBoundingClientRect(),x=u.x+u.width*.84,y=u.y+u.height*.5;
   const fire=type=>e.dispatchEvent(new PointerEvent(type,{pointerId:25,button:0,pointerType:'touch',clientX:x,clientY:y}));
   qa.aim(0);
   const result=[first,visible(),u.width===r.width&&u.height===r.height&&r.width>0,e.contains(document.elementFromPoint(x,y))];
   fire('pointerdown');result.push(visible(),e.dataset.blick);
   fire('pointercancel');result.push(visible(),probe().yaw);
   fire('pointerdown');fire('pointerup');result.push(visible(),Math.round(probe().yaw*180/Math.PI));
   fire('pointerdown');qa.act('p');set('ring35','always');id('apGo').click();fire('pointerup');
   return [...result,visible(),Math.round(probe().yaw*180/Math.PI)]
  });
  console.log(BROWSER,b.version(),createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex'),mode);
  assert.deepEqual(mode,['visible','hidden',true,true,'visible','→ 30°','hidden',0,'hidden',30,'visible',30]);
  const run=(von,wo,art)=>page.evaluate(gang,{von,bis:von+1,tier:'katze',wo,art,nahpunkt:true,detail33:true,trace34:true});
  const s=await run(3923,'alle','springen');
  const frames=s.frames.slice(105,111);
  assert.ok(frames.every(f=>f.paws.some(p=>p.stance)));
  assert.ok(frames[0].paws[3].stance&&frames[1].paws[1].stance&&!frames[1].paws[3].stance);
  assert.ok(frames[1].paws[3].gap>5);
  const d=await run(60,'felder','wenden');
  for(const r of [s,d]){
   assert.ok(!r.rig.over&&!r.daneben&&!r.flight33.under&&r.sole32.length>40);
   assert.ok(r.sole32.every(x=>x[8]<=10));
   console.log('Folge',r.sole32[0][0],r.sole32.length,Math.max(...r.sole32.map(x=>x[8])),r.movement35.limited)
  }
  assert.ok(d.movement35.limited>0&&d.movement35.stops===0);
  const cliff=await run(7352,'steil','wenden');
  assert.equal(cliff.daneben,0);
  assert.ok(cliff.frames[19].paws[1].stance&&Math.abs(cliff.frames[19].paws[1].gap)<5);
  await page.evaluate(()=>qa.talente.set(null,1));
  const step=await run(6401,'stufe','halten');
  assert.equal(step.daneben,0);
  assert.ok(step.frames.slice(120,129).every(f=>f.paws[2].stance&&Math.abs(f.paws[2].gap)<5));
  assert.deepEqual(errors,[])
 }finally{await b.close()}
});
