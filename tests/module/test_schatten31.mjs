import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../../quelle/ap.js',import.meta.url),'utf8');
const fn=source.slice(source.indexOf('function light(next)'),source.indexOf('return {prepare9,software,'));
function check(code){
 const calls=[];
 const gl={uniform4f:(key,...values)=>{if(key==='dog')calls.push(values)}};
 const render=new Function('gl','dogs23','check20','hero','shade23','clamp',
  'let active9;'+code+';light({apLight:"hero",apDog:"dog",sight18:null})');
 for(const state of [null,{phase:'run'},null]){
  render(gl,[{x:4,z:1,h:2,far:false,air:false}],state,{x:0,y:0,z:0,h:0},()=>0,()=>0)
 }
 assert.deepEqual(calls,[[4,1,2,1],[0,0,0,0],[4,1,2,1]]);
}
test('Hundeschatten nur im Spiel und direkt nach Rückkehr',()=>{
 check(fn);const old=fn.replace('if(!check20)for','for');
 assert.notEqual(fn,old);assert.throws(()=>check(old),{code:'ERR_ASSERTION'})
});
