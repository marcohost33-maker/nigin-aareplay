import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../../quelle/sohle32.js',import.meta.url),'utf8');
const swing36=new Function('clamp',src+';return swing36')((x,l,h)=>Math.max(l,Math.min(h,x)));
const step36=(u,travel,params={},p={})=>swing36({speed:0,paws:[{u,off:0,wx:travel,wz:0,startX36:0,startZ36:0,...params}],...p},0);
test('Bodenfreiheit bleibt begrenzt, unabhängig vom Vorzeichen und monoton im Weg',()=>{
 for(let j=0;j<=100;j++){
  let last=0;
  for(let i=0;i<=80;i++){
   const z=step36(j/100,i/1000);
   assert.ok(Number.isFinite(z)&&z>=last&&z<=.052);
   assert.equal(z,step36(j/100,-i/1000));last=z
  }
 }
 assert.equal(step36(.92,.125),.022)
});
test('Kein Anheben im Stand, beim Landefang, in Ruhe oder ohne Daten',()=>{
 for(const params of [{stance:true},{catch34:true}])assert.equal(step36(.5,.2,params,{speed:3}),0);
 assert.equal(step36(.4,.2,{},{rest:true}),0);assert.equal(swing36({},1),0);
 assert.equal(step36(.5,0),0)
});
test('Gleicher Schritt in X und Z, gleiches Mass bei Verschiebung der Welt',()=>{
 const a=step36(.05,.032);
 const b=step36(.05,0,{wx:10,startX36:10,wz:-11.968,startZ36:-12});
 assert.ok(Math.abs(a-b)<1e-12);
 assert.equal(step36(.5,.01,{},{speed:6}),.052)
});
