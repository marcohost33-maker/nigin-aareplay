import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gang,starten,BROWSER,vorbereiten,FILE} from './messen.mjs';
const browser=await starten(createRequire(import.meta.url)('playwright'));
try{
 const page=await browser.newPage({viewport:{width:640,height:400}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())});
 await page.addInitScript(vorbereiten);await page.goto(FILE);
 const hash=createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex');
 for(const [art,wo,von,bis] of [['wenden','felder',60,61],['wenden','felder',1821,1845],['wenden','steil',1891,1915],['halten','stufe',2131,2155],['springen','alle',3901,3925]]){
  const config={art,wo,von,bis,tier:'katze'};
  const data=await page.evaluate(gang,config);
  if(!data.rig||data.rig.samples!==(bis-von)*600||errors.length)throw Error('Fehlende Messdaten '+errors.join(','));
  console.log(JSON.stringify({hash,browser:BROWSER,version:browser.version(),config,data}))
 }
}finally{await browser.close()}
