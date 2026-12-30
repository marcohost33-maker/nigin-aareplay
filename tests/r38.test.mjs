import {test} from 'node:test';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FILE,vorbereiten,starten,BROWSER,gang} from './messen.mjs';
test('Freier Schritt am Hang und beim Wiederanlaufen',{timeout:360000},async()=>{
 const b=await starten(createRequire(import.meta.url)('playwright')),errors=[];
 try{
  const page=await b.newPage({viewport:{width:375,height:667},hasTouch:true});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(vorbereiten);page.setDefaultTimeout(120000);await page.goto(FILE);
  for(const [von,wo,art,n,i,size] of [[1911,'steil','wenden',84,0,10],[2135,'stufe','halten',130,3,10],[5491,'stufe','halten',81,2,7],[5491,'stufe','halten',84,1,10],[1843,'felder','wenden',35,1,4],[2135,'stufe','halten',46,1,10]]){
   await page.evaluate(size=>{
    if(!probe().isCat)qa.act('x');
    const t=qa.talente;t.set(null,1);
    for(let i=4;i<size;i++)if(!t.plus(1,2,1))throw Error('Grösse')
   },size);
   const d=await page.evaluate(gang,{von,bis:von+1,tier:'katze',wo,art,nahpunkt:true,detail33:true,trace34:true});
   const m=d.movement35,f=d.frames[n].paws[i];
   console.log(BROWSER,b.version(),von,n,i,f.gap,f.nearPoint,m.allUnder36.length);
   assert.equal(m.allUnder36.length,0);
   assert.equal(d.daneben,0);
   assert.ok(d.sole32.every(r=>r[8]<=10));
   assert.ok(f.nearPoint==null||f.nearPoint<=10);
   assert.equal(m.nearOver,0);
   // Grenzen der Lieferung R38c (Korrektur/Ablauf.mjs). Der verworfene Zwischenstand R38 hatte andere.
   if(von===1911)assert.ok(Math.max(...d.frames.slice(82,87).map(t=>t.paws[i].maxVertical37))<321);
   if(von===2135 && n===130)assert.ok(f.maxPoint<7);
   if(von===5491 && n===81)assert.ok(f.maxPoint<30);
   if(n===84 && von===5491){
    assert.ok(f.stance && f.maxPoint<199);
    assert.ok(Math.max(...d.frames.slice(80,86).map(t=>t.paws[i].maxPoint))<199);
   }
   if(von===1843 || n===46)assert.ok(f.stance && f.maxPoint<200)
  }
  console.log(createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex'));
  assert.deepEqual(errors,[])
 }finally{await b.close()}
});
// Beim Sprung bergauf kommt der Hang der Katze entgegen, waehrend sie noch steigt. Bis R35 neigte sich der Rumpf erst im Fallen:
// die Stuetzpfote stand beim Aufsetzen bis zu 12 cm ueber dem Boden, fliegende Pfoten steckten im Hang.
test('Landung bergauf und Pfoten im Flug',{timeout:360000},async()=>{
 const b=await starten(createRequire(import.meta.url)('playwright')),errors=[];
 try{
  const page=await b.newPage({viewport:{width:375,height:667},hasTouch:true});
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(vorbereiten);page.setDefaultTimeout(120000);await page.goto(FILE);
  for(const size of [4,10]){
   await page.evaluate(size=>{
    if(!probe().isCat)qa.act('x');
    const t=qa.talente;t.set(null,1);
    for(let i=4;i<size;i++)if(!t.plus(1,2,1))throw Error('Grösse')
   },size);
   for(const [von,n,i] of [[153,58,3],[81,56,2],[331,58,2]]){
    const d=await page.evaluate(gang,{von,bis:von+1,tier:'katze',wo:'steil',art:'springen',nahpunkt:true,detail33:true,trace34:true}),f=d.frames[n].paws[i];
    console.log(BROWSER,b.version(),size,von,n,i,f.stance,f.gap,d.daneben,d.flight33.under,d.flight33.deepest);
    // Die Pfote muss an derselben Stelle weiter tragen, sonst waere der Abstand nur aus der Zaehlung verschwunden.
    assert.ok(f.stance&&Math.abs(f.gap)<5,'Stützpfote');
    assert.equal(d.daneben,0);
    assert.equal(d.flight33.under,0,'Pfote im Hang');
    assert.ok(!d.rig.over)
   }
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
});
