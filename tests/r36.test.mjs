import {test} from 'node:test';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FILE,vorbereiten,starten,BROWSER,gang} from './messen.mjs';
test('Bodenfreiheit beim Auslaufen und an Stufen',{timeout:360000},async()=>{
 const b=await starten(createRequire(import.meta.url)('playwright')),errors=[];
 try{
  const page=await b.newPage({viewport:{width:375,height:667},hasTouch:true});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(vorbereiten);page.setDefaultTimeout(120000);await page.goto(FILE);
  await page.evaluate(()=>{
   if(!probe().isCat)qa.act('x');
   const t=qa.talente;t.set(null,1);
   for(let i=4;i<10;i++)if(!t.plus(1,2,1))throw Error('Grösse')
  });
  for(const [von,wo,art,n,i] of [[2135,'stufe','halten',134,3],[5445,'steil','wenden',8,3],[5491,'stufe','halten',84,1],[1899,'steil','wenden',111,0]]){
   const d=await page.evaluate(gang,{von,bis:von+1,tier:'katze',wo,art,nahpunkt:true,detail33:true,trace34:true});
   const m=d.movement35,f=d.frames[n].paws[i];
   console.log(BROWSER,b.version(),von,n,i,f.gap,f.nearPoint,m.allUnder36.length);
   assert.equal(m.allUnder36.length,0);
   assert.equal(d.daneben,0);
   assert.ok(d.sole32.every(r=>r[8]<=10));
   assert.ok(f.nearPoint==null||f.nearPoint<=10);
   if(von===5445)assert.ok(f.stance&&f.gap>0&&f.gap<5);
   if(von===2135)assert.ok(!f.stance&&f.gap>0)
  }
  console.log(createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex'));
  assert.deepEqual(errors,[])
 }finally{await b.close()}
});
