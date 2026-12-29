import {createRequire} from 'node:module';
import {gang,vorbereiten,starten,FILE} from './messen.mjs';
const b=await starten(createRequire(import.meta.url)('playwright'));
try{
 const p=await b.newPage({viewport:{width:640,height:400}});
 await p.addInitScript(vorbereiten);await p.goto(FILE,{timeout:process.env.AARE_LANGSAM==='1'?120000:30000});
 const first=Number(process.env.AARE_STUFEN||10);
 if(!Number.isInteger(first)||first<4||first>10)throw Error('Stufe');
 await p.evaluate(level=>{
  if(!probe().isCat)qa.act('x'); const t=qa.talente;t.set(null,1);
  for(let k=4;k<level;k++)if(!t.plus(1,2,1))throw Error('Talent')
 },first);
 for(const [art,wo,von] of [['wenden','steil',1903],['halten','stufe',4867],['springen','alle',3923]]){
  const result=await p.evaluate(gang,{art,wo,von,bis:von+1,tier:'katze',trace34:true});
  if(result.frames.length!==150)throw Error('Fehlende Takte');
  console.log(JSON.stringify({size:first,art,wo,von,frames:result.frames}))
 }
}finally{await b.close()}
