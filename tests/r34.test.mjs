import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FILE,vorbereiten,starten,BROWSER,gang} from './messen.mjs';

test('Stufenabstieg und vertikale Blickgrenze',{timeout:300000},async()=>{
 const b=await starten(createRequire(import.meta.url)('playwright'));
 const errors=[],hash=createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex');
 try{
  const page=await b.newPage({hasTouch:true,viewport:{width:375,height:667}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(vorbereiten);await page.goto(FILE,{timeout:120000});
  const test=await page.evaluate(()=>{
   qa.dogMode('keine');if(!probe().isCat)qa.act('x');
   const t=qa.talente;t.set(null,1);
   for(let k=0;k<6;k++)if(!t.plus(1,2,1))throw Error('Talent');
   const id=s=>document.getElementById(s);
   qa.act('p');id('tab1').click();id('blick32').value='30';
   id('blick32').dispatchEvent(new Event('change'));id('apGo').click();qa.act('t');
   const e=id('apCam'),r=e.getBoundingClientRect(),held=new Set();
   e.setPointerCapture=i=>held.add(i);e.hasPointerCapture=i=>held.has(i);e.releasePointerCapture=i=>held.delete(i);
   const fire=(type,y)=>e.dispatchEvent(new PointerEvent(type,{button:0,pointerId:77,pointerType:'touch',clientX:r.x+r.width/2,clientY:r.y+r.height*(.5+.37*y)}));
   const values=[];
   for(const y of [-1,-1,1,1,1,1,1]){
    const before=probe().pitch;
    fire('pointerdown',y);const text=e.dataset.blick;
    if(probe().pitch!==before)throw Error('Vorzeitige Drehung');
    fire('pointerup',y);
    if(e.dataset.blick!==undefined)throw Error('Vorschau nicht beendet');
    values.push([text,Number(((probe().pitch-before)*180/Math.PI).toFixed(1))])
   }
   fire('pointerdown',-1);const pitch=probe().pitch;fire('pointercancel',-1);
   return {values,cancel:pitch===probe().pitch,size:t.level(1,2)}
  });
  console.log(BROWSER,b.version(),hash,test);
  assert.equal(test.size,10);assert.ok(test.cancel);
  assert.deepEqual(test.values.map(x=>x[1]+0),[-10,0,15,15,15,7.1,0]);
  assert.deepEqual(test.values.map(x=>x[0]),['↑ 10°','Grenze','↓ 15°','↓ 15°','↓ 15°','↓ 7,1°','Grenze']);
  const s=await page.evaluate(gang,{tier:'katze',wo:'stufe',art:'halten',von:4867,bis:4868,nahpunkt:true,detail33:true,trace34:true});
  const a=s.frames.slice(14,18).map(f=>f.paws[1]);console.log('Abstieg',a.map(p=>[p.stance,p.gap,p.distance]));
  assert.ok(s.frames[14].air&&!s.frames[15].air&&a[0].gap>5&&a[0].gap<10);
  assert.ok(!a[1].stance&&a[2].stance&&a[1].distance<8&&a[2].distance<8&&a[3].distance<1);
  assert.ok(!s.rig.over&&!s.daneben&&!s.flight33.under);
  assert.deepEqual(errors,[])
 }finally{await b.close()}
});
