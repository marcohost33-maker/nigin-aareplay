// Pause und neue Fenstergroesse. Eine neue Groesse loescht die Zeichenflaeche. Waehrend Menue oder Karte offen sind, laeuft
// keine Zeit: Das Bild muss trotzdem stehen, in der neuen Groesse, und Tier, Uhr und Kamera duerfen sich nicht bewegen.
import {test} from 'node:test';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
test('Neue Fenstergrösse in der Pause lässt das Bild stehen',{timeout:240000},async t=>{
 const b=await starten(createRequire(import.meta.url)('playwright')),errors=[];
 try{
  const page=await b.newPage({viewport:{width:320,height:240}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(vorbereiten);page.setDefaultTimeout(120000);await page.goto(FILE);
  if(!await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl'))){assert.notEqual(BROWSER,'chromium','Chromium ohne WebGL');t.skip('WebGL fehlt');return}
  await page.evaluate(()=>{
   const wahl=document.getElementById('apRenderer');wahl.value='light';wahl.dispatchEvent(new Event('change'));
   document.getElementById('apClose').click();for(let i=0;i<4;i++)frame();
   // Alle Bildpunkte: Nach Hin- und Zurueckdrehen muss dasselbe Bild stehen wie vor der Pause. Liefe Zeit, waere das Wasser weiter.
   window.punkte40=()=>{const c=document.getElementById('view'),gl=c.getContext('webgl'),p=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,p);return p};
   window.farben40=()=>{const c=document.getElementById('view'),gl=c.getContext('webgl'),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,p=new Uint8Array(w*4),s=new Set;for(let y=2;y<h;y+=4){gl.readPixels(0,y,w,1,gl.RGBA,gl.UNSIGNED_BYTE,p);for(let i=0;i<p.length;i+=28)s.add(p[i]<<16|p[i+1]<<8|p[i+2])}return s.size};
   // Mitzaehlen, wie oft wirklich gezeichnet wird: Ein ruhendes Menue soll nicht dauernd rechnen.
   window.bilder40=0;const gl=document.getElementById('view').getContext('webgl'),alt=gl.clear;gl.clear=function(m){if(m&gl.COLOR_BUFFER_BIT&&!gl.getParameter(gl.FRAMEBUFFER_BINDING))bilder40++;return alt.call(this,m)};
  });
  // Ein Bild wird nach dem Zeigen verworfen. Gelesen wird darum im selben Schritt wie gezeichnet; das Foto des Fensters zeigt, was man sieht.
  const lage=()=>page.evaluate(()=>{const p=probe();return JSON.stringify([p.x,p.z,p.y,p.yaw,p.pitch,p.clock,p.time])});
  const drehen=async(w,h)=>{
   await page.setViewportSize({width:w,height:h});await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[w,h],{polling:50});await page.waitForTimeout(200);
   return page.evaluate(()=>{const n=bilder40,c=document.getElementById('view');frame();const f=bilder40>n?farben40():0,eins=bilder40-n,q=punkte40();let anders=q.length===vorher40.length?0:null;if(anders===0)for(let i=0;i<q.length;i++)anders+=q[i]!==vorher40[i];for(let i=0;i<20;i++)frame();return {farben:f,anders,bilder:eins,danach:bilder40-n-eins,quer:c.width>c.height}});
  };
  const out={};
  // Mitten in der Bewegung anhalten, auch mit eigener Kameradrehung.
  for(const [name,knopf] of [['menue','apMenu'],['karte','apMission']]){
   await page.evaluate(id=>{for(const type of ['keydown','keyup']){for(const key of ['w','ArrowRight'])document.body.dispatchEvent(new KeyboardEvent(type,{key,bubbles:true}));for(let i=0;i<20;i++)frame()}window.vorher40=punkte40();document.getElementById(id).click()},knopf);assert.ok(await page.evaluate(()=>document.getElementById('apDialog').open),name+' ist nicht offen');
   await page.evaluate(()=>{for(let i=0;i<3;i++)frame()});const vor=await lage();
   out[name]=[await drehen(240,320),await drehen(320,240)];out[name].steht=await lage()===vor;
   await page.evaluate(()=>{document.getElementById('apClose').click()});assert.ok(!await page.evaluate(()=>document.getElementById('apDialog').open));
   out[name].weiter=await page.evaluate(()=>{const f=probe().frame;frame();frame();return probe().frame>f&&farben40()>20});
  }
  t.diagnostic(JSON.stringify(out,(k,v)=>Array.isArray(v)?{...v}:v));
  for(const [name,r] of Object.entries(out)){
   assert.ok(r.every(x=>x.farben>20),name+': Bild in der Pause leer');assert.deepEqual(r.map(x=>x.quer),[false,true],name+': alte Bildgrösse');
   assert.deepEqual(r.map(x=>[x.bilder,x.danach]),[[1,0],[1,0]],name+': zeichnet nicht genau einmal');assert.ok(r.steht,name+': Zeit läuft in der Pause');assert.equal(r[1].anders,0,name+': Das Bild hat sich in der Pause verändert');assert.ok(r.weiter,name+': läuft nach der Pause nicht weiter');
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
});
