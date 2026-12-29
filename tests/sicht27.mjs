// Visual check of the real menu, including a mixed session and a narrow touch viewport.
import {createRequire} from 'node:module';
import {FILE,vorbereiten,starten} from './messen.mjs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const browser=await starten(createRequire(import.meta.url)('playwright'));
const dir=process.argv[2]||'messbilder';mkdirSync(dir,{recursive:true});
try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:375,height:667}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())});
 page.setDefaultTimeout(180000);await page.addInitScript(vorbereiten);await page.goto(FILE);
 await page.evaluate(()=>{
  qa.dogMode('wach');qa.here(-70,185);
  const d=qa.dogs[0];
  Object.assign(d,{x:60,z:185,hot:true,state:'sucht'});qa.run(1);
  qa.act('x');Object.assign(d,{x:60,z:185,hot:true,state:'jagt'});qa.run(1);
  frame();document.getElementById('apMenu').click();document.getElementById('tab4').click()
 });
 for(const [width,height] of [[320,568],[375,667],[568,320],[844,390],[1280,720]]){
  await page.setViewportSize({width,height});
  for(const i of [0,1]){
   const out=await page.evaluate(i=>{
    const s=document.getElementById('sheet4'),b=s.querySelector('.bilanz27');
    document.getElementById('tier25'+i).click();s.scrollTop=0;
    b.scrollIntoView({block:'nearest',behavior:'instant'});
    const {x,y,width,height}=b.getBoundingClientRect();
    const visible=[y+3,y+height-3].every(py=>b.contains(document.elementFromPoint(x+width/2,py)));
    return {visible,text:b.innerText,spill:Math.max(s.scrollWidth-s.clientWidth,b.scrollWidth-b.clientWidth),x,y,width,height}
   },i);
   assert.ok(out.text.includes((i?'Digi Cat':'Nigin')+' · 1 abgehängt · 0 Mal erwischt'),out.text);
   assert.ok(out.visible&&out.spill<=1&&out.x>=0&&out.x+out.width<=width+1&&out.height>0,JSON.stringify(out));
   console.log(JSON.stringify({width,height,i,out}))
  }
  await page.screenshot({path:dir+'/bilanz'+width+'.png',timeout:180000});
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
