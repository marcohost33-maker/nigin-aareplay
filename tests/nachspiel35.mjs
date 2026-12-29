import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FILE,gang,vorbereiten,starten,BROWSER} from './messen.mjs';
const b=await starten(createRequire(import.meta.url)('playwright'));
const hash=createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex');
const paths=[[1897,'steil','wenden',[4]],[1898,'steil','wenden',[4,10]],[3923,'alle','springen',[4,10]],
 [5442,'steil','wenden',[4,7,10]],[5444,'steil','wenden',[4,7,10]],[5493,'stufe','halten',[4,7,10]],
 [4867,'stufe','halten',[10]],[1903,'steil','wenden',[10]],[6401,'stufe','halten',[4]],[7352,'steil','wenden',[10]]];
try{
 const p=await b.newPage({viewport:{width:640,height:400}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())});
 await p.addInitScript(vorbereiten);await p.goto(FILE,{timeout:120000});
 for(const size of [4,7,10]){
  await p.evaluate(size=>{
   if(!probe().isCat)qa.act('x');
   const t=qa.talente;t.set(null,1);
   for(let i=4;i<size;i++)if(!t.plus(1,2,1))throw Error('Stufe');
   if(t.level(1,2)!==size)throw Error('Grösse')
  },size);
  for(const [von,wo,art,levels] of paths)if(levels.includes(size)){
   const result=await p.evaluate(gang,{tier:'katze',art,wo,von,bis:von+1,nahpunkt:true,trace34:true});
   if(result.frames.length!==150||errors.length)throw Error('Messung '+errors.join(','));
   console.log(JSON.stringify({hash,browser:BROWSER,version:b.version(),size,von,wo,art,frames:result.frames}))
  }
 }
}finally{await b.close()}
