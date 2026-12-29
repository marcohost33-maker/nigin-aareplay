import {analyse} from '../bilanz27.mjs';
import assert from 'node:assert/strict';
const build=()=>[1,37].flatMap(folge=>[true,false].map(katze=>({
 folge,katze,reverse:true,sha256:'local',rows:[0,.5].map(extra=>Array.from({length:folge===1?96:24},(_,id)=>({
  id,hund:id%6,folge,seed:folge*7919+13+id,katze,extra,x:0,z:1,X:10,Z:21,jagd:60,t:400,art:extra?'heim':'fang'
 })))
})));
const good=analyse(build(),'local');assert.equal(good.length,4);
assert.deepEqual(good.map(t=>t.pairs['fang → entkommen']),[96,96,24,24]);
for(const change of [
 d=>d.pop(),d=>d[0].sha256='alt',d=>d[2]=d[1],d=>d[1].rows[0].pop(),d=>d[1].reverse=false,
 ...[{jagd:61},{X:11},{art:'abbruch'},{art:'offen'},{t:1400},{extra:0},{seed:1},{id:1}].map(v=>d=>Object.assign(d[0].rows[1][0],v))
]){
 const data=build();change(data);assert.throws(()=>analyse(data,'local'),{code:'ERR_ASSERTION'})
}
console.log('13 fehlerhafte Messreihen zurückgewiesen')
