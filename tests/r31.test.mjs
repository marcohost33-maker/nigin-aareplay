import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
test('Pruefszene ohne Marker stellt die Laufkamera wieder her',{timeout:180000},async()=>{
 const browser=await starten(createRequire(import.meta.url)('playwright')),errors=[];
 try{
  const page=await browser.newPage({viewport:{width:375,height:667}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(vorbereiten);await page.goto(FILE);
  const result=await page.evaluate(()=>{
   const id=s=>document.getElementById(s);
   qa.act('m');id('mission13').click();qa.here(-70,185);qa.dogMode('keine');qa.aim(0);
   qa.keys.add('w');qa.keys.add('shift');qa.run(95);qa.keys.clear();
   qa.mesh(true);const beforeMarkers=qa.probe31().markers;const base=qa.mesh().length,first=qa.probe31();
   const ctrl=()=>{const {windClock,rush,level}=qa.probe31();return [windClock,rush,level]};
   qa.act('p');id('tab2').click();const start=ctrl();
   id('mode31').value='cpu';id('start20').click();
   const series=id('step20').textContent;
   qa.mesh(true);const mid=qa.probe31(),size=qa.mesh().length;
   const projected=qa.fox.vertexCount*9;
   id('stop20').click();
   const end=ctrl(),after=qa.mesh().length;
   return {beforeMarkers,first,mid,start,end,base,size,projected,series,after,active:qa.probe31().active,paused:probe().dlg,save:id('save30').disabled}
  });
  console.log(BROWSER,browser.version(),JSON.stringify(result));
  assert.ok(result.first.rush>0&&result.base>result.size&&result.beforeMarkers>0);
  assert.equal(result.mid.markers,0);assert.equal(result.mid.rush,0);
  assert.equal(result.mid.windClock,0);assert.ok(result.mid.active);
  assert.match(result.series,/1 von 3/);assert.equal(result.size,result.projected);
  assert.deepEqual(result.start,result.end);assert.equal(result.base,result.after);
  assert.ok(!result.active&&result.paused&&result.save);assert.deepEqual(errors,[])
 }finally{await browser.close()}
});
