// Generate a separate test build. Simulate the original gait, solve all
// joints and apply the exact CPU shader only to the 391 measured points.
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {inline} from '../tools/pruefen.mjs';
export function project(url){
 let s=readFileSync(new URL(url),'utf8');
 const edit=(a,b)=>{if(s.split(a).length!==2)throw Error('Uneindeutige Stelle '+a);s=s.replace(a,()=>b)};
 const bind='const rigid37=soleLists.map';
 edit(bind,'const ids38=soleLists.flat();\n'+bind);
 const a='let weights=digitWeights(m,fr),v=m.v,n=m.n,out=m.out,N=m.normal;for(let i=0,j=0;i<v.length;i+=3,j+=4){';
 edit(a,a.split(';for')[0]+';for(const off38 of ids38){let i=off38/3,j=off38/9*4;');
 edit('for(let a=0;a<cat.v.length/3;a++){','for(const off38 of ids38){o=off38;const a=off38/9;');
 edit('if(isCat)actor=omitCat?none9:drawCat(fp);','if(isCat)return drawCat(fp);');
 s=s.replace(/script-src '[^;]*'/,()=>`script-src ${inline(s,'script').join(' ')}`);
 const dir=mkdtempSync(join(tmpdir(),'aare-messung-'));
 process.on('exit',()=>rmSync(dir,{recursive:true,force:true}));
 const file=join(dir,'Messung.html');writeFileSync(file,s);
 return {file:pathToFileURL(file).href,build:createHash('sha256').update(s).digest('hex')}
}
