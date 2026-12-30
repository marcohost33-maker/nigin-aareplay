import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../../quelle/sohle32.js',import.meta.url),'utf8');
const {release37,plantYaw32,same37,swing36}=new Function('clamp','wrap',src+';return {release37,plantYaw32,same37,swing36}')((x,l,h)=>Math.max(l,Math.min(h,x)),x=>Math.atan2(Math.sin(x),Math.cos(x)));
test('Masken verlangen unveränderte Höhen im gleichen Durchlauf',()=>{
 for(let m=0;m<16;m++){
  const a=[1,2,3,4],b=a.map((v,i)=>m>>i&1?v:v+.000000001);
  assert.equal(same37(a,b),m)
 }
 assert.equal(same37(null,[0,-0,1,NaN]),3)
});
test('Übergang über die Winkelgrenze in beiden Richtungen',()=>{
 for(const sign of [-1,1]){
  const f={u:0,heading37:sign*(Math.PI-.01),twist32:0};
  release37(f,-sign*(Math.PI-.01),0,true);
  assert.ok(Math.abs(f.twist32+sign*.02)<1e-12);
  for(let j=-180;j<=180;j++){
   f.u=.16;release37(f,j*.017,0,true);
   assert.ok(Math.abs(f.twist32)<=Math.PI/4)
  }
 }
});
test('Im Stand, beim Fang und ab 36 Prozent bleibt die ursprüngliche Orientierung',()=>{
 for(const patch of [{stance:true},{catch34:true},{u:.36},{u:1},{heading37:undefined},{}]){
  const f={u:.02,heading37:1,twist32:.43,...patch},g={...f};
  plantYaw32(g,-.3,.25);release37(f,-.3,.25,!!Object.keys(patch).length);
  assert.equal(f.twist32,g.twist32);assert.equal(f.worldYaw32,g.worldYaw32)
 }
});
test('Winkelreserve ist symmetrisch, gesättigt und begrenzt',()=>{
 const h=turn=>swing36({speed:0,turn,paws:[{u:0,wx:0,wz:0}]},0);
 let last=0;
 for(let j=0;j<100;j++){
  const x=h(j/100);
  assert.ok(x>=last&&x<=.022);assert.equal(x,h(-j/100));last=x
 }
 assert.ok(h(.2)>0);assert.equal(h(.2),h(.5))
});
