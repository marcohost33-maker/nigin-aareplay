// Die automatische Aufloesung darf kein leeres Bild zeigen. Eine neue Breite loescht die Zeichenflaeche: Geschieht das nach dem
// Zeichnen, sieht man bis zum naechsten Bild nichts. Gelesen wird deshalb im selben Schritt, direkt nach jedem Bild.
import {test} from 'node:test';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
test('Automatische Auflösung zeigt nie ein leeres Bild',{timeout:240000},async t=>{
 const b=await starten(createRequire(import.meta.url)('playwright')),errors=[];
 try{
  const page=await b.newPage({viewport:{width:320,height:240}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(vorbereiten);page.setDefaultTimeout(120000);await page.goto(FILE);
  if(!await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl'))){assert.notEqual(BROWSER,'chromium','Chromium ohne WebGL');t.skip('WebGL fehlt');return}
  const r=await page.evaluate(()=>{
   const wahl=document.getElementById('apRenderer');wahl.value='light';wahl.dispatchEvent(new Event('change'));
   document.getElementById('apClose').click();
   const c=document.getElementById('view'),gl=c.getContext('webgl');let zeit=1e6;
   // Farben im Bild, jede vierte Zeile. Ein geloeschtes Bild hat genau eine.
   const farben=()=>{const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,p=new Uint8Array(w*4),s=new Set;for(let y=2;y<h;y+=4){gl.readPixels(0,y,w,1,gl.RGBA,gl.UNSIGNED_BYTE,p);for(let i=0;i<p.length;i+=28)s.add(p[i]<<16|p[i+1]<<8|p[i+2])}return s.size};
   const out={bilder:0,leer:[],wechsel:[],wenig:1/0};
   const bild=ms=>{tick(zeit+=ms);const n=farben();out.bilder++;out.wenig=Math.min(out.wenig,n);const g=c.width+'x'+c.height;if(out.wechsel.at(-1)!==g)out.wechsel.push(g);if(n<20)out.leer.push([out.bilder,n,g])};
   // 60 ms je Bild: Die Automatik senkt die Aufloesung. Nach zwei Wechseln noch drei Bilder, dann genuegt es.
   for(let k=0,rest=3;k<110&&rest;k++){bild(60);if(out.wechsel.length>2)rest--}
   // Positivkontrolle: Eine andere Breite nach dem Zeichnen muss auffallen. Dieselbe Breite laesst Chromium bei WebGL stehen.
   tick(zeit+=16.6);c.width--;out.kontrolle=farben();return out
  });
  t.diagnostic(JSON.stringify(r));
  assert.equal(r.kontrolle,1,'Pruefung erkennt kein leeres Bild');
  assert.ok(r.wechsel.length>=3,'Aufloesung hat nicht zweimal gewechselt: '+r.wechsel);
  assert.deepEqual(r.leer,[]);
  assert.deepEqual(errors,[])
 }finally{await b.close()}
});
