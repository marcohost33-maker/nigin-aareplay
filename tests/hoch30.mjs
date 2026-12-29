// Identische Kamerabewegungen mit und ohne zwischenzeitlich gestartete und abgebrochene Geräteprüfung.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
const browser=await starten(createRequire(import.meta.url)('playwright')),errors=[];
try{
 const page=await browser.newPage({viewport:{width:640,height:400}});
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(180000);
 await page.addInitScript(vorbereiten);
 console.log(BROWSER,browser.version(),createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex'));
 const data=[];
 for(const stop of [false,true]){
  await page.goto(FILE);
  const runs=await page.evaluate(stop=>{
   const el=s=>document.getElementById(s),res=[];
   if(!probe().isCat)qa.act('x');
   qa.dogMode('keine');
   const set=el('apRenderer');
   for(const mode of ['light','full','cpu']){
    set.value=mode;set.dispatchEvent(new Event('change'));frame();
    if(probe().renderer!==mode)continue;
    for(const [i,j] of qa.jobs.filter(q=>q.cat).entries())for(const z of ['1','4'])for(const dir of [-1,1]){
     qa.here(j.x,j.z);qa.aim(0);qa.act(z);qa.act('e');qa.run(130);
     if(!probe().hero.perch)throw Error('Hochsitz nicht erreicht');
     for(let k=0;k<80;k++){qa.aim(dir*k*.066);qa.camera(1/60)}
     qa.act('p');el('tab2').click();
     if(stop){el('start20').click();el('stop20').click()}
     el('apGo').click();
     const path=[];
     for(let k=80;k<110;k++){
      qa.aim(dir*k*.066);const {ey,tgt}=qa.camera(1/60);
      path.push([...ey,...tgt])
     }
     qa.act('e');qa.run(190);
     if(probe().hero.perch||probe().hero.air||probe().dlg)throw Error('Rückkehr fehlgeschlagen');
     res.push({id:[mode,i,z,dir].join('/'),path})
    }
   }
   return res
  },stop);
  data.push(runs)
 }
 const [a,b]=data;
 assert.equal(a.length,b.length);assert.equal(a.length,BROWSER==='chromium'?36:12);
 const deltas=a.map(({id,path},i)=>{
  assert.equal(id,b[i].id);
  const max=Math.max(...path.map((r,j)=>Math.hypot(...r.map((x,k)=>x-b[i].path[j][k]))));
  assert.ok(Number.isFinite(max));return {id,max}
 });
 console.log(JSON.stringify(deltas));console.log('Wege',a.length,'abweichend',deltas.filter(d=>d.max>1e-9).length,'Maximum',Math.max(...deltas.map(d=>d.max)));
 assert.deepEqual(errors,[]);assert.ok(deltas.every(d=>d.max<=1e-9),'Kamerapfad verändert')
}finally{await browser.close()}
