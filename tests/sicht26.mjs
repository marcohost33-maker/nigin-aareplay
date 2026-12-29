import {createRequire} from 'node:module';
import {FILE,vorbereiten,starten} from './messen.mjs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const browser=await starten(createRequire(import.meta.url)('playwright'));
const dir=process.argv[2]||'messbilder';mkdirSync(dir,{recursive:true});
try{
 const page=await browser.newPage({hasTouch:true});page.setDefaultTimeout(180000);await page.addInitScript(vorbereiten);
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())});
 await page.goto(FILE);
 for(const [w,h,mode,cat] of [[320,568,'light',false],[375,667,'light',true],[568,320,'cpu',true],[844,390,'full',false],[1280,720,'full',true]]){
  await page.setViewportSize({width:w,height:h});
  const data=await page.evaluate(([mode,cat])=>{
   const el=id=>document.getElementById(id),change=(id,v)=>{el(id).value=v;el(id).dispatchEvent(new Event('change'))};
   change('apRenderer',mode);qa.dogMode('wach');qa.keys.clear();qa.here(-70,185);qa.aim(0);
   if(cat!==probe().isCat)qa.act('x');change('vorlauf26','0.5');
   const d=qa.dogs[0],q=qa.hero();Object.assign(d,{state:'horcht',x:q.x+2,y:qa.floor(q.x+2,q.z-5),z:q.z-5,h:Math.PI,doubt:1.15,check:0,look:0,calm:0,since:0});
   qa.run(1);frame();frame();
   const rect=id=>{const {x,y,width,height}=el(id).getBoundingClientRect();return [x,y,width,height]};
   return {mode:probe().renderer,text:el('wachText23').textContent,hero:probe().isCat,boxes:['herz25','wach23','beute23'].filter(id=>el(id).getClientRects().length).map(rect)}
  },[mode,cat]);
  console.log(JSON.stringify({w,h,...data}));assert.equal(data.hero,cat);assert.ok(data.text.includes('Los!'));
  const overlap=await page.evaluate(()=>{
   const a=document.querySelector('#apNote').getBoundingClientRect();
   return [...document.querySelectorAll('#apMoves button')].some(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.top<a.bottom&&b.bottom>a.top&&b.left<a.right&&b.right>a.left})
  });assert.equal(overlap,false,'Hinweis über Taste bei '+w);
  for(const [x,y,a,b] of data.boxes){assert.ok(x>=-.5&&y>=0&&x+a<=w+.5&&y+b<h/2)}
  await page.screenshot({path:dir+'/'+mode+w+'.png',timeout:180000});
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
