// Usage: node tests/bilanz27.mjs path/to/paare.jsonl
import {readFileSync} from 'node:fs';
import {messstand27} from './messstand27.mjs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

export function analyse(data,hash){
 const keys=new Set(),result=[],types=['fang','heim','distanz','offen','ungesehen'];
 const outcome=r=>['heim','distanz'].includes(r.art)?'entkommen':r.art;
 for(const {folge,katze,rows,sha256,reverse} of data){
  assert.equal(hash,sha256);assert.equal(reverse,true);assert.ok([1,37].includes(folge));assert.equal(typeof katze,'boolean');
  const key=folge+'/'+katze,n=folge===1?96:24;
  assert.ok(!keys.has(key));keys.add(key);assert.equal(rows.length,2);
  const counts=rows.map((series,k)=>{
   assert.equal(series.length,n);
   const sums=Object.fromEntries(types.map(t=>[t,0]));
   for(const [id,r] of series.entries()){
    assert.deepEqual([r.id,r.hund,r.extra,r.katze,r.folge],[id,id%6,k*.5,katze,folge]);
    assert.ok(types.includes(r.art));sums[r.art]++;
    assert.ok([r.x,r.z,r.X,r.Z].every(Number.isFinite));
    assert.equal(r.seed,folge*7919+13+id);
    assert.ok(Number.isInteger(r.t)&&r.t>=1&&r.t<=1320);
    assert.equal(r.jagd===null,r.art==='ungesehen');
    if(r.jagd!==null)assert.ok(Number.isInteger(r.jagd)&&r.jagd>0&&r.jagd<=r.t);
    if(['offen','ungesehen'].includes(r.art))assert.equal(r.t,1320)
   }
   return sums
  });
  const pairs={};
  for(let i=0;i<n;i++){
   const a=rows[0][i],b=rows[1][i];
   for(const k of ['x','z','X','Z','seed','hund','jagd'])assert.equal(a[k],b[k],k);
   const change=outcome(a)+' → '+outcome(b);pairs[change]=(pairs[change]||0)+1
  }
  result.push({tier:katze?'Digi Cat':'Nigin',folge,n,standard:counts[0],plus05:counts[1],pairs})
 }
 assert.equal(keys.size,4,'Vier vollständige Gruppen erwartet');return result
}
if(fileURLToPath(import.meta.url)===process.argv[1]){
 const data=readFileSync(process.argv[2],'utf8').trim().split('\n').map(x=>JSON.parse(x));
 const {quelle:hash}=messstand27();
 console.log(JSON.stringify(analyse(data,hash),null,2))
}
