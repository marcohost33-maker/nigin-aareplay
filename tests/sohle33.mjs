import {project} from './projektion38.mjs';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gang,starten,BROWSER,vorbereiten,FILE} from './messen.mjs';
const measure=process.env.AARE_SCAN==='1'&&process.env.AARE_VOLL!=='1'?project(FILE):{file:FILE};
const browser=await starten(createRequire(import.meta.url)('playwright'));
try{
 const page=await browser.newPage({viewport:{width:640,height:400}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())});
 await page.addInitScript(vorbereiten);await page.goto(measure.file,{timeout:process.env.AARE_LANGSAM==='1'?120000:30000});
 const hash=createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex');
 const plan=[['wenden','felder',60,61],['wenden','felder',1821,1845],['wenden','steil',1891,1915],['halten','stufe',2131,2155],['springen','alle',3901,3925]];
 const extra=[['wenden','steil',4800,4812],['halten','stufe',4860,4872],['springen','alle',4910,4922]];
 const levels=(process.env.AARE_STUFEN||'4,10').split(',').map(Number);
 for(const size of levels){
  if(!Number.isInteger(size)||size<4||size>10)throw Error('Stufe');
  const factor=await page.evaluate(level=>{
    if(!probe().isCat)qa.act('x');
    const T=qa.talente;T.set(null,1);
    for(let k=4;k<level;k++)if(!T.plus(1,2,1))throw Error('Punkte');
    if(T.level(1,2)!==level)throw Error('Grösse');
    return T.me().scale
  },size);
  if(factor!==1+.03*(size-4))throw Error('Massstab '+factor);
 const blind=[['wenden','steil',6101,6109],['halten','stufe',6401,6409],['springen','alle',6701,6709]];
 const challenge=[['wenden','steil',7341,7353],['halten','stufe',7881,7893],['springen','alle',8311,8323]];
 const unseen=[['wenden','steil',9121,9131],['halten','stufe',9401,9411],['springen','alle',9751,9761]];
 const fresh37=[['wenden','felder',11401,11409],['wenden','steil',11701,11709],['halten','stufe',12101,12109],['springen','alle',12501,12509]];
 const reserve38=[['wenden','felder',13121,13127],['wenden','steil',13701,13707],['halten','stufe',14101,14107],['springen','alle',14421,14427]];
 const cases=process.env.AARE_PROBE==='spektrum'?[...(size===7?[]:[...plan,...extra,...blind]),['wenden','steil',5441,5453],['halten','stufe',5490,5502],['springen','alle',5800,5812],...challenge,...unseen,...fresh37,...reserve38]:process.env.AARE_PROBE==='r38'?reserve38:process.env.AARE_PROBE==='r37'?fresh37:process.env.AARE_PROBE==='r36'?unseen:process.env.AARE_PROBE==='r35'?challenge:process.env.AARE_PROBE==='blind'?blind:process.env.AARE_PROBE==='kritisch'?[['wenden','steil',1903,1904],['halten','stufe',4860,4872],['springen','alle',3901,3925]]:process.env.AARE_PROBE==='neu'?[['wenden','steil',5441,5453],['halten','stufe',5490,5502],['springen','alle',5800,5812]]:process.env.AARE_PROBE==='kurz'?[['wenden','steil',1891,1897]]:process.env.AARE_PROBE==='extra'?extra:[...plan,...extra];
 for(const [art,wo,von,bis] of cases){
  const config={art,wo,von,bis,tier:'katze'};
  const scan38=process.env.AARE_SCAN==='1';
  const data=await page.evaluate(gang,{...config,nahpunkt:true,detail33:true,scan38,norm37:scan38});
  if(data.sole32.length!==data.kontakt.paare||!data.rig||data.rig.samples!==(bis-von)*600||errors.length)throw Error('Fehlende Messdaten '+errors.join(','));
  console.log(JSON.stringify({hash,projected:measure.build,browser:BROWSER,version:browser.version(),config,size,factor,data}))
 }
}}finally{await browser.close()}
