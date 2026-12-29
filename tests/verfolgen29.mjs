// Use the first 60 s to determine entry. Extend only pursuits that have started and remain undecided.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {messstand27} from './messstand27.mjs';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
import assert from 'node:assert/strict';
import {run} from './jagd27.mjs';
const {sha256}=messstand27();
const data=readFileSync(process.argv[2],'utf8').trim().split('\n').map(x=>JSON.parse(x));
const browser=await starten(createRequire(import.meta.url)('playwright'));
try{
 const page=await browser.newPage();await page.addInitScript(vorbereiten);await page.goto(FILE);
 for(const {folge,katze,rows} of data)for(const row of rows){
  const open=row.filter(x=>x.art==='offen');if(!open.length)continue;
  const cases=open.map(({jagd,t,art,extra,katze,...rest})=>rest);
  const args={cases,katze,extra:row[0].extra};
  assert.deepEqual(await page.evaluate(run,{...args,grenze:3600}),open);
  const result=await page.evaluate(run,{...args,grenze:7200});
  for(const [i,r] of result.entries()){
   assert.equal(r.jagd,open[i].jagd);assert.ok(r.t>3600&&r.t<=7200);assert.notEqual(r.art,'ungesehen');
   console.log(JSON.stringify({sha256,browser:BROWSER,version:browser.version(),...r}))
  }
 }
 assert.equal(sha256,messstand27().sha256)
}finally{await browser.close()}
