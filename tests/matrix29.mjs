// Paired trials. One dog, no butterflies, disposable browser context per series.
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
import assert from 'node:assert/strict';
function plan({folge,n}){
 let s=folge*7919+13;
 const r=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
 return Array.from({length:n},(_,id)=>{
  const hund=id%6,[hx,hz]=qa.homes27[hund],seed=(Math.imul(folge,7919)+id+13)>>>0;
  for(let j=0;j<200;j++){
   const w=r()*6.283,m=9+9*r(),x=hx+18*(r()-.5),z=hz+18*(r()-.5),X=x+m*Math.cos(w),Z=z+m*Math.sin(w);
   if(qa.valid(x,z,.3)&&qa.valid(X,Z,.3)&&qa.visible13({x,z},{x:X,z:Z}))return {folge,id,hund,seed,x,z,X,Z}
  }
  throw Error('Kein gültiger Start '+id)
 })
}
import {run} from './jagd27.mjs';
const hash=()=>createHash('sha256').update(readFileSync(fileURLToPath(FILE))).digest('hex');
const reverse=process.argv.includes('--rueckwaerts');
const sha256=hash(),browser=await starten(createRequire(import.meta.url)('playwright'));
async function pageForTrial(){
 const page=await browser.newPage();page.setDefaultTimeout(180000);await page.addInitScript(vorbereiten);await page.goto(FILE);
 assert.equal(hash(),sha256);return page
}
try{
 for(const folge of [1,37]){
  const page=await pageForTrial(),cases=await page.evaluate(plan,{folge,n:folge===1?96:24});await page.close();
  for(const katze of [true,false]){
   const rows=[];
   for(const extra of [0,.5,1]){
    const p=await pageForTrial(),data=await p.evaluate(run,{cases:reverse?[...cases].reverse():cases,katze,extra,grenze:3600});await p.close();
    if(reverse)data.reverse();
    assert.equal(hash(),sha256);
    rows.push(data);console.error(folge,katze,extra,data.filter(r=>r.art==='fang').length,'von',data.length)
   }
   for(const set of rows.slice(1))assert.deepEqual(rows[0].map(r=>r.jagd),set.map(r=>r.jagd));
   console.log(JSON.stringify({sha256,browser:BROWSER,version:browser.version(),folge,katze,reverse,rows}))
  }
 }
}finally{await browser.close()}
