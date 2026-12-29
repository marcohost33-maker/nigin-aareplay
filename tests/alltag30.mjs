// Unveränderte Offline-Datei, ohne Testschalter, Ersatz-Takt oder Zugriff auf interne Spielfunktionen.
import {createRequire} from 'node:module';
import {mkdirSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {FILE, BROWSER, starten} from './messen.mjs';
const require=createRequire(import.meta.url);
const dir=process.env.AARE_BELEGE;
if(!dir)throw Error('AARE_BELEGE fehlt');
mkdirSync(dir,{recursive:true});
const browser=await starten(require('playwright')),errors=[];
try{
 const page=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,reducedMotion:'reduce'});
 page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())});
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(240000);
 await page.goto(FILE);
 console.log(BROWSER,browser.version(),createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex'));
 const click=id=>page.locator('#'+id).click();
 assert.ok(await page.evaluate(()=>!window.qa&&!window.__AP_TEST__));
 await click('apMenu');await click('tab2');
 for(let i=0;i<2;i++){
  await click('start20');
  await page.locator('#check20').waitFor({state:'visible'});
  await page.locator('#result20').waitFor({state:'visible'});
  console.log(await page.inputValue('#text20'));assert.ok(await page.isEnabled('#save30'));
 }
 const save=async name=>{
  const ready=page.waitForEvent('download');await click('save30');const download=await ready;
  await download.saveAs(dir+'/'+name+'.json');await download.delete();
  return JSON.parse(readFileSync(dir+'/'+name+'.json'))
 };
 const valid=await save(BROWSER+'-lokal');
 assert.ok(valid.comparison.rows.length>=3&&valid.first.profile.scale===1);
 await page.evaluate(readFileSync(require.resolve('axe-core/axe.min.js'),'utf8'));
 const check=async()=>{
  const v=await page.evaluate(async()=> (await axe.run('dialog[open]',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
  console.log('axe',JSON.stringify(v));assert.deepEqual(v,[])
 };
 await check();
 await click('start20');await page.locator('#check20').waitFor({state:'visible'});
 await page.setViewportSize({width:667,height:375});
 await page.locator('#result20').waitFor({state:'visible'});
 assert.match(await page.inputValue('#text20'),/unvollständig.*Fenstergrösse/);
 assert.ok(await page.isDisabled('#save30'));assert.match(await page.textContent('#message30'),/bleibt/);
 await click('tab1');await page.locator('#practice17 summary').click();await check();
 await click('apGo');await page.locator('#apDialog').waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);console.log('OK · zwei Durchläufe, Grössenwechsel, Abbruch, Rückkehr, keine externen Anfragen')
}finally{await browser.close()}
