import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FILE,vorbereiten,starten,BROWSER,gang} from './messen.mjs';
const dir=process.env.AARE_BELEGE,hash=()=>createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex');
test('Blickschritte mit Freigabe, Neutralstellung und Abbruch',{timeout:180000},async()=>{
 const b=await starten(createRequire(import.meta.url)('playwright'));
 const sha=hash(),errors=[];
 try{
 const page=await b.newPage({hasTouch:true,viewport:{width:375,height:667}});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())});
 await page.addInitScript(vorbereiten);await page.goto(FILE,{timeout:process.env.AARE_LANGSAM==='1'?120000:30000});
 await page.evaluate(()=>{qa.dogMode('keine');qa.here(-70,185);qa.aim(0);qa.run(3);qa.act('p');document.getElementById('tab1').click()});
 const choose=page.locator('#blick32');
 assert.equal(await choose.inputValue(),'0');
 await choose.selectOption('30');assert.ok(await page.locator('#camSpeed').isDisabled());
 if(dir){mkdirSync(dir,{recursive:true});await choose.scrollIntoViewIfNeeded();await page.screenshot({path:dir+'/'+BROWSER+'-blick.png'})}
 const r=await page.evaluate(()=>{
 const id=s=>document.getElementById(s),q=()=>+(probe().yaw*180/Math.PI).toFixed(6),v=[];
 const pad={connected:true,index:0,id:'Test',mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]};
 navigator.getGamepads=()=>[pad];id('apGo').click();qa.aim(0);qa.run(2);
 const key=(type,k,repeat=false)=>apKey(new KeyboardEvent(type,{key:k,repeat}));
 key('keydown','ArrowRight');key('keydown','ArrowRight',true);qa.run(35);v.push(q());key('keyup','ArrowRight');
 key('keydown','ArrowLeft');key('keyup','ArrowLeft');v.push(q());
 const e=id('apCam'),rect=e.getBoundingClientRect(),capture=new Set();
 if(!rect.width)throw Error('Kein Steuerfeld');
 e.setPointerCapture=k=>capture.add(k);e.hasPointerCapture=k=>capture.has(k);e.releasePointerCapture=k=>capture.delete(k);
 function p(type,x=1,y=0,i=11){
 e.dispatchEvent(new PointerEvent(type,{pointerType:'touch',button:0,pointerId:i,clientX:rect.left+rect.width*(.5+.35*x),clientY:rect.top+rect.height*(.5+.35*y)}))
 }
 p('pointerdown');qa.run(18);v.push(q());p('pointerup',1,0,12);v.push(q());p('pointerup');v.push(q());
 for(const t of ['pointercancel','lostpointercapture','pointerup']){
  p('pointerdown');p(t,t==='pointerup'?0:-1);v.push(q())
 }
 const start=probe().pitch;p('pointerdown',0,1);p('pointerup',0,1);const delta=probe().pitch-start;
 pad.axes[2]=1;qa.run(30);v.push(q());pad.axes[2]=-1;qa.run(4);v.push(q());pad.axes[2]=0;qa.run(2);pad.axes[2]=-1;qa.run(2);v.push(q());
 p('pointerdown');qa.act('p');p('pointerup');id('apGo').click();qa.run(6);v.push(q());pad.axes[2]=0;qa.run(2);
 qa.act('p');id('tab1').click();id('inverted').click();id('keysArrows18').click();id('apGo').click();
 p('pointerdown',0,1);p('pointerup',0,1);const inverse=probe().pitch-start;
 key('keydown','d');key('keyup','d');v.push(q());
 qa.act('p');id('tab1').click();return {v,delta,inverse}
 });
 console.log(BROWSER,b.version(),sha,r);
 assert.deepEqual(r.v.map(x=>x+0),[30,0,0,0,30,30,30,30,60,60,30,30,60]);
 assert.ok(Math.abs(r.delta-Math.PI/12)<1e-6&&Math.abs(r.inverse)<1e-6);
 for(const angle of [15,45,0]){
  await choose.selectOption(String(angle));
  assert.equal(await page.locator('#camSpeed').isDisabled(),angle!==0);
  const d=await page.evaluate(()=>{
   document.getElementById('apGo').click();qa.aim(0);
   apKey(new KeyboardEvent('keydown',{key:'d'}));qa.run(12);apKey(new KeyboardEvent('keyup',{key:'d'}));
   const v=probe().yaw;qa.act('p');document.getElementById('tab1').click();return v
  });
  assert.ok(Math.abs(d-(angle?angle*Math.PI/180:2.15*12/60))<1e-6,JSON.stringify([angle,d]))
 }
 assert.equal(sha,hash());assert.deepEqual(errors,[])
 }finally{await b.close()}
});
test('Sohlenpunkte am Steilhang behalten ihren Ort',{timeout:180000},async()=>{
 const b=await starten(createRequire(import.meta.url)('playwright'));
 try{
  const page=await b.newPage({viewport:{width:640,height:400}});
  await page.addInitScript(vorbereiten);await page.goto(FILE,{timeout:process.env.AARE_LANGSAM==='1'?120000:30000});
  const s=await page.evaluate(gang,{tier:'katze',wo:'steil',art:'wenden',von:1891,bis:1894,nahpunkt:true});
  const points=s.sole32.filter(p=>p[9]>0),peak=Math.max(...points.map(p=>p[10]));
  console.log('Sohle',BROWSER,hash(),s.kontakt.paare,points.length,peak);
  assert.ok(s.kontakt.paare>350&&points.length>300);
  assert.ok(peak<9&&s.kontakt.maxMm<6&&s.daneben===0&&s.rig.over===0);
 }finally{await b.close()}
});
