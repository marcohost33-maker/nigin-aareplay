import {test} from 'node:test';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {starten,FILE,vorbereiten,BROWSER,gang} from './messen.mjs';
const dir=process.env.AARE_BELEGE;
test('Digi Cat an Hang und Stufe mit Blickvorschau',{timeout:300000},async()=>{
 const browser=await starten(createRequire(import.meta.url)('playwright')),errors=[];
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:375,height:667}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(blob|data|file):/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(vorbereiten);await page.goto(FILE,{timeout:process.env.AARE_LANGSAM==='1'?120000:30000});
  const sha=createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex');
  const prep=await page.evaluate(()=>{
   qa.dogMode('keine');if(!probe().isCat)qa.act('x');
   const t=qa.talente;t.set(null,1);
   for(let k=0;k<6;k++)if(!t.plus(1,2,1))throw Error('Grösse');
   qa.act('p');const id=s=>document.getElementById(s);id('tab1').click();
   const el=id('blick32');el.value='30';el.dispatchEvent(new Event('change'));
   id('practice17').open=true;const right=id('right17'),owner=new Set();
   right.setPointerCapture=k=>owner.add(k);right.hasPointerCapture=k=>owner.has(k);right.releasePointerCapture=k=>owner.delete(k);
   window.input33=(type,x,y)=>{
    const r=right.getBoundingClientRect();
    right.dispatchEvent(new PointerEvent(type,{pointerId:17,button:0,pointerType:'touch',clientX:r.x+r.width*(.5+x),clientY:r.y+r.height*(.5+y)}));
    return right.dataset.blick||''
   };
   right.scrollIntoView({block:'center',behavior:'instant'});
   const v0=probe().yaw,first=input33('pointerdown',.34,0),stopp=input33('pointermove',0,0),vertical=input33('pointermove',0,.37);
   return [t.level(1,2),first,stopp,vertical,v0===probe().yaw]
  });
  assert.deepEqual(prep,[10,'→ 30°','Stopp','↓ 15°',true]);
  if(dir)await page.screenshot({timeout:process.env.AARE_LANGSAM==='1'?120000:30000,path:dir+'/'+BROWSER+'-probe.png'});
  assert.equal(await page.evaluate(()=>{
    const txt=input33('pointercancel',0,0);document.getElementById('apGo').click();return txt
  }),'');
  const check=(art,wo,von)=>page.evaluate(gang,{tier:'katze',wo,art,von,bis:von+1,nahpunkt:true,detail33:true});
  const hill=await check('wenden','steil',1903),edge=await check('halten','stufe',4867);
  console.log(BROWSER,browser.version(),sha,hill.spaltMm,edge.flight33.count,edge.flight33.deepest);
  assert.ok(hill.rig.supports>200&&hill.rig.over===0&&hill.daneben===0&&hill.spaltMm[4]<5);
  assert.ok(edge.flight33.count>0&&edge.flight33.deepest>=-.1);
  assert.ok(edge.flight33.land.some(x=>x[3]&&x[1]===15));
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
});
