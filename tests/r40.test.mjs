// Pause und neue Fenstergroesse. Eine neue Groesse loescht die Zeichenflaeche. Waehrend Menue oder Karte offen sind, laeuft
// keine Zeit: Das Bild muss trotzdem stehen, in der neuen Groesse, und Tier, Uhr und Kamera duerfen sich nicht bewegen.
import {test} from 'node:test';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
test('Neue Fenstergrösse in der Pause lässt das Bild stehen',{timeout:240000},async t=>{
 const b=await starten(createRequire(import.meta.url)('playwright')),errors=[];
 try{
  // Ohne reduzierte Bewegung: Sonst steht die Uhr von Wasser und Wind ohnehin, und eine in der Pause laufende Uhr fiele nicht auf.
  const page=await b.newPage({viewport:{width:320,height:240},reducedMotion:'no-preference'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(vorbereiten);
  // Die Uhr beginnt bei zwei Sekunden: Eine Zeitsperre kurz nach dem Start koennte sonst ein leeres Bild vortaeuschen.
  await page.addInitScript(()=>{let uhr=2000;window.frame=()=>window.tick(uhr+=16.667)});page.setDefaultTimeout(120000);await page.goto(FILE);
  if(!await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl'))){assert.notEqual(BROWSER,'chromium','Chromium ohne WebGL');t.skip('WebGL fehlt');return}
  await page.evaluate(()=>{
   const wahl=document.getElementById('apRenderer');wahl.value='light';wahl.dispatchEvent(new Event('change'));
   document.getElementById('apClose').click();
   // Kurz nach dem Start aendern sich von Bild zu Bild noch einzelne Bildpunkte, auch ohne Drehen (nach 4 Bildern 643 Bytes, nach 24 keine).
   for(let i=0;i<24;i++)frame();
   // Alle Bildpunkte: Nach Hin- und Zurueckdrehen muss dasselbe Bild stehen wie vor der Pause. Liefe Zeit, waere das Wasser weiter.
   window.punkte40=()=>{const c=document.getElementById('view'),gl=c.getContext('webgl'),p=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,p);return p};
   window.farben40=()=>{const c=document.getElementById('view'),gl=c.getContext('webgl'),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,p=new Uint8Array(w*4),s=new Set;for(let y=2;y<h;y+=4){gl.readPixels(0,y,w,1,gl.RGBA,gl.UNSIGNED_BYTE,p);for(let i=0;i<p.length;i+=28)s.add(p[i]<<16|p[i+1]<<8|p[i+2])}return s.size};
   // Mitzaehlen, wie oft wirklich gezeichnet wird: Ein ruhendes Menue soll nicht dauernd rechnen.
   window.bilder40=0;const gl=document.getElementById('view').getContext('webgl'),alt=gl.clear;gl.clear=function(m){if(m&gl.COLOR_BUFFER_BIT&&!gl.getParameter(gl.FRAMEBUFFER_BINDING))bilder40++;return alt.call(this,m)};
  });
  // Ein Bild wird nach dem Zeigen verworfen. Gelesen wird darum im selben Schritt wie gezeichnet; das Foto des Fensters zeigt, was man sieht.
  const lage=()=>page.evaluate(()=>{const p=probe(),werte=[p.hero.x,p.hero.z,p.hero.y,p.yaw,p.pitch,p.clock,p.time];if(!werte.every(Number.isFinite))throw Error('Messwert fehlt: '+JSON.stringify(werte));return JSON.stringify(werte)});
  const groesse=async(w,h)=>{
   await page.setViewportSize({width:w,height:h});await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[w,h],{polling:50});
   // Erst messen, wenn die Seite die neue Groesse uebernommen hat: Auf einem vollen Rechner kommt die Meldung spaet.
   await page.waitForFunction(q=>{const c=document.getElementById('view');return c.width>c.height===q},w>h,{polling:50});await page.waitForTimeout(100)
  };
  const drehen=async(...lagen)=>{
   for(const [w,h] of lagen)await groesse(w,h);
   return page.evaluate(()=>{const start=bilder40,c=document.getElementById('view');let farben=0,anders=null,wann=null,weit=0,wo=null;
    // 48 Takte sind 0,8 Sekunden: Auch ein Bild, das erst spaeter kaeme, zaehlt.
    for(let k=0;k<48;k++){const n=bilder40;frame();if(bilder40===n||wann!==null)continue;wann=k;farben=farben40();const q=punkte40();if(q.length===vorher40.length){anders=0;for(let i=0;i<q.length;i++){const d=Math.abs(q[i]-vorher40[i]);if(d){anders++;const x=(i>>2)%c.width,y=(i>>2)/c.width|0;wo=wo?[Math.min(wo[0],x),Math.min(wo[1],y),Math.max(wo[2],x),Math.max(wo[3],y)]:[x,y,x,y];if(d>weit)weit=d}}}}
    return {farben,anders,weit,wo:wo&&wo.join(),bilder:bilder40-start,wann,quer:c.width>c.height}});
  };
  const out={};
  // Mitten in der Bewegung anhalten, auch mit eigener Kameradrehung.
  for(const [name,knopf] of [['menue','apMenu'],['karte','apMission']]){
   await page.evaluate(id=>{for(const type of ['keydown','keyup']){for(const key of ['w','ArrowRight'])document.body.dispatchEvent(new KeyboardEvent(type,{key,bubbles:true}));for(let i=0;i<4;i++)frame()}window.vorher40=punkte40();document.getElementById(id).click()},knopf);assert.ok(await page.evaluate(()=>document.getElementById('apDialog').open),name+' ist nicht offen');
   await page.evaluate(()=>{for(let i=0;i<30;i++)frame()});const vor=await lage();
   out[name]=[await drehen([240,320]),await drehen([320,240]),await drehen([240,320],[320,240])];out[name].steht=await lage()===vor;
   await page.evaluate(()=>{document.getElementById('apClose').click()});assert.ok(!await page.evaluate(()=>document.getElementById('apDialog').open));
   out[name].weiter=await page.evaluate(()=>{const f=probe().frame;frame();frame();return probe().frame>f&&farben40()>20});
  }
  t.diagnostic(JSON.stringify(out,(k,v)=>Array.isArray(v)?{...v}:v));
  for(const [name,r] of Object.entries(out)){
   assert.ok(r.every(x=>x.farben>20),name+': Bild in der Pause leer');assert.deepEqual(r.map(x=>x.quer),[false,true,true],name+': alte Bildgrösse');
   assert.deepEqual(r.map(x=>[x.bilder,x.wann]),[[1,0],[1,0],[1,0]],name+': zeichnet nicht genau einmal');assert.ok(r.steht,name+': Zeit läuft in der Pause');assert.deepEqual([r[1].anders,r[2].anders],[0,0],name+': Das Bild hat sich in der Pause verändert');assert.ok(r.weiter,name+': läuft nach der Pause nicht weiter');
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
});
// Verliert der Browser die Grafik und bekommt sie in der Pause zurueck, bleibt die Groesse gleich. Die Flaeche ist trotzdem leer.
test('Grafik in der Pause verloren und zurück: das Bild steht wieder',{timeout:180000},async t=>{
 const b=await starten(createRequire(import.meta.url)('playwright')),errors=[];
 try{
  const page=await b.newPage({viewport:{width:320,height:240},reducedMotion:'no-preference'});page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(vorbereiten);await page.addInitScript(()=>{let uhr=2000;window.frame=()=>window.tick(uhr+=16.667)});page.setDefaultTimeout(120000);await page.goto(FILE);
  if(!await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl')?.getExtension('WEBGL_lose_context'))){assert.notEqual(BROWSER,'chromium','Chromium ohne WebGL');t.skip('WebGL oder Verlustprobe fehlt');return}
  const r=await page.evaluate(async()=>{
   const wahl=document.getElementById('apRenderer');wahl.value='light';wahl.dispatchEvent(new Event('change'));document.getElementById('apClose').click();for(let i=0;i<8;i++)frame();
   const c=document.getElementById('view'),gl=c.getContext('webgl'),verlust=gl.getExtension('WEBGL_lose_context');
   const farben=()=>{const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,p=new Uint8Array(w*4),s=new Set;for(let y=2;y<h;y+=4){gl.readPixels(0,y,w,1,gl.RGBA,gl.UNSIGNED_BYTE,p);for(let i=0;i<p.length;i+=28)s.add(p[i]<<16|p[i+1]<<8|p[i+2])}return s.size};
   const lage=()=>{const p=probe();return [p.hero.x,p.hero.z,p.hero.y,p.yaw,p.pitch,p.clock,p.time]},ereignis=(name,tun)=>new Promise(ok=>{c.addEventListener(name,()=>setTimeout(ok,60),{once:true});tun()});
   frame();const vorher=farben(),lauf=lage();frame();const bewegt=lage()[6]>lauf[6];document.getElementById('apMenu').click();for(let i=0;i<4;i++)frame();
   const groesse=[c.width,c.height],still=lage();await ereignis('webglcontextlost',()=>verlust.loseContext());await ereignis('webglcontextrestored',()=>verlust.restoreContext());
   let nachher=0;for(let i=0;i<12;i++){frame();nachher=Math.max(nachher,farben())}
   return {vorher,nachher,bewegt,offen:document.getElementById('apDialog').open,groesse,danach:[c.width,c.height],verloren:probe().glLost,still,ende:lage()}
  });
  t.diagnostic(JSON.stringify(r));assert.ok(r.vorher>20&&r.bewegt,'Messweg: vor der Pause kein Bild oder keine Zeit');assert.ok(r.still.every(Number.isFinite),'Messwert fehlt');
  assert.ok(r.offen);assert.equal(r.verloren,false);assert.deepEqual(r.danach,r.groesse);assert.ok(r.nachher>20,'Bild nach der Rückkehr leer: '+r.nachher+' Farben');assert.deepEqual(r.ende,r.still,'Zeit oder Lage läuft in der Pause');assert.deepEqual(errors,[])
 }finally{await b.close()}
});
