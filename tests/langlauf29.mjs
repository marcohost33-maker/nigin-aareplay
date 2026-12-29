// Aus dem Paketstamm starten. Nur mit dem unveränderten lokalen Spiel verwenden.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {BROWSER,FILE,vorbereiten,starten} from './messen.mjs';
const expected=readFileSync(new URL('../SHA256SUMS.txt',import.meta.url),'utf8').slice(0,64);
const hash=()=>createHash('sha256').update(readFileSync(fileURLToPath(FILE))).digest('hex');
assert.equal(hash(),expected);
const require=createRequire(new URL('./messen.mjs',import.meta.url));
const browser=await starten(require('playwright'));
const dir=process.env.AARE_BELEGE;
if(!dir)throw Error('AARE_BELEGE fehlt');
mkdirSync(dir,{recursive:true});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:375,height:667}});
 console.log(BROWSER,browser.version(),hash());
 page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(vorbereiten);await page.goto(FILE);
 for(const limit of [false,true]){
  await page.evaluate(limit=>{
   const id=s=>document.getElementById(s);
   if(!probe().dlg)id('apMenu').click();
   id('tab2').click();id('apDuration').value='600';id('apTrialStart').click();
   if(limit){for(let i=0;i<200010;i++)qa.timeSample(2)}
   else{for(let i=0;i<3000;i++)for(const v of [15,20,50,55,60])qa.timeSample(v)}
   id('apMenu').click();id('tab2').click()
  },limit);
  const wait=page.waitForEvent('download');await page.evaluate(()=>document.getElementById('allTimes16').click());
  const dl=await wait,buf=readFileSync(await dl.path()),r=JSON.parse(buf);
  const row=[r.trial.complete,r.frames,r.activeSeconds,r.session28.over50,r.session28.maxStreak50,r.trial.blocks.map(v=>v.frames)];
  console.log(JSON.stringify(row));
  assert.deepEqual(row,limit?[false,200000,400,0,0,[30000,30000,30000,30000,30000,30000,20000,0,0,0]]:[true,15000,600,6000,2,Array(10).fill(1500)]);
  assert.deepEqual(r.trial.quality29,limit?{stop:'limit',over34:0,over50:0,lateMs:0,sparseMinutes:3}:
    {stop:'target',over34:9000,over50:6000,lateMs:345000,sparseMinutes:0});
  writeFileSync(dir+'/'+BROWSER+(limit?'-limit':'-600')+'.json',buf);await dl.delete()
 }
 assert.deepEqual(errors,[]);assert.equal(hash(),expected);
}finally{await browser.close()}
