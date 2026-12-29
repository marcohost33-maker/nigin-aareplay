import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
const digest=()=>createHash('sha256').update(readFileSync(fileURLToPath(FILE))).digest('hex');
const hash=digest(),browser=await starten(createRequire(import.meta.url)('playwright'));
try{
 const page=await browser.newPage({viewport:{width:1100,height:800},hasTouch:true});
 await page.addInitScript(vorbereiten);await page.goto(FILE);console.log(BROWSER,browser.version(),hash);
 const stats=await page.evaluate(()=>{
  const pad={mapping:'standard',index:0,id:'Test',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  navigator.getGamepads=()=>[pad];
  let now=performance.now();performance.now=()=>now;
  const tick=()=>{now+=20;frame()},id=s=>document.getElementById(s),h={};
  qa.dogMode('keine');qa.run(3);
  for(const how of ['direkt','sichtbar','ausserhalb'])for(let i=0;i<24;i++){
   qa.act('p');tick();id('tab1').click();id('mapping18').open=true;
   const w=document.querySelector('[data-key=w]'),s=id('sheet1');
   w.focus({preventScroll:how!=='direkt'});
   if(how==='sichtbar')w.scrollIntoView({block:'center',behavior:'instant'});
   if(how==='ausserhalb')s.scrollTop=0;
   const b=w.getBoundingClientRect(),box=s.getBoundingClientRect(),old=s.scrollTop;
   const visible=b.top>=box.top-1&&b.bottom<=box.bottom+1;
   pad.axes[1]=1;tick();tick();tick();pad.axes[1]=0;tick();
   const target=document.activeElement.dataset.key;
   const key=[how,visible?'sichtbar':'verdeckt',target!== 'w'&&target?'weiter':s.scrollTop>old?'gescrollt':'unverändert'].join('/');
   h[key]=(h[key]||0)+1;id('apGo').click()
  }
  return h
 });
 console.log(JSON.stringify(stats));assert.equal(stats['sichtbar/sichtbar/weiter'],24);assert.equal(stats['ausserhalb/verdeckt/gescrollt'],24);assert.equal(digest(),hash)
}finally{await browser.close()}
