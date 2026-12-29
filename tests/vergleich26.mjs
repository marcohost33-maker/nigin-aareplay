import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FILE,flucht,vorbereiten,starten,BROWSER} from './messen.mjs';
import assert from 'node:assert/strict';
const file=process.argv[2]?pathToFileURL(process.argv[2]).href:FILE;
const hash=()=>createHash('sha256').update(readFileSync(fileURLToPath(file))).digest('hex');
const sha256=hash(),browser=await starten(createRequire(import.meta.url)('playwright'));
try {
 const folgen=(process.env.FOLGEN||'1,37').split(',').map(Number);
 const tiere=(process.env.TIERE||'katze,fuchs').split(',');
 const extraZeit=(process.env.VORSPRUNG||'0,0.5,1').split(',').map(Number);
 const serien=extraZeit.map(t=>['gerade',t]);if(!process.env.VORSPRUNG)serien.push(['gabe',0]);
 for(const folge of folgen) for(const tier of tiere) for(const [art,extra] of serien){
  assert.ok(['katze','fuchs'].includes(tier)&&Number.isInteger(folge)&&[0,.5,1].includes(extra));
  const page=await browser.newPage();page.setDefaultTimeout(180000);
  await page.addInitScript(vorbereiten);await page.goto(file);assert.equal(hash(),sha256);
  const ok=await page.evaluate(v=>{const e=document.getElementById('vorlauf26');if(!e)return v===0;
   e.value=String(v);e.dispatchEvent(new Event('change'));return e.value===String(v)},extra);
  if(!ok){await page.close();continue}
  const result=await page.evaluate(flucht,{historisch:true,tier,folge,art,zahl:96,zoegern:60});
  const {sicher,erwischt,offen,ungesehen,keinOrt}=result;
  assert.equal(sicher+erwischt+offen+ungesehen+keinOrt,96);assert.equal(keinOrt,0);
  console.log(JSON.stringify({sha256,browser:BROWSER,version:browser.version(),tier,extra,...result}));await page.close();
 }
}finally{await browser.close()}
