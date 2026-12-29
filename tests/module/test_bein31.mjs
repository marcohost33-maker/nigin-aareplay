import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const code=readFileSync(new URL('../../quelle/bein31.js',import.meta.url),'utf8');
const load=s=>new Function(s+'\nreturn leg31')();
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
function check(ik){
 let count=0;
 for(const f of [-1,1])for(const hip of [[0,0,0],[-.145,.4,-.3]])for(const x of [0,.3,.46,.459999999,.51,-.7])for(const y of [0,.1,-.1,.7,-.7])for(const z of [0,.2,-.2,.8]){
  const t=[x,y,z].map((v,i)=>v+hip[i]);
  const [toe,knee]=ik(hip,...t,f);
  assert.ok(Math.abs(dist(knee,hip)-.23)<1e-10);
  assert.ok(Math.abs(dist(toe,knee)-.23)<1e-10);
  assert.ok(dist(toe,hip)<=.460000001);
  if(dist(hip,t)<.46)assert.ok(dist(t,toe)<1e-9);
  if(Math.hypot(x,z)<=.46)assert.ok(Math.hypot(toe[0]-t[0],toe[2]-t[2])<1e-9);
  count++;
 }
 return count
}
test('Beide Segmente bleiben auch an den Grenzen 0,23 lang',()=>assert.equal(check(load(code)),480));
test('Vier fehlerhafte Gelenkvarianten werden verworfen',()=>{
 for(const [a,b] of [['side2>limit*limit','false'],['Math.min(hip[1]+v,y)','y'],[':-f*bow',':0'],['half=.23','half=.24']]){
  const s=code.replace(a,b);assert.notEqual(s,code);assert.throws(()=>check(load(s)),{code:'ERR_ASSERTION'})
 }
});
