import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('../../quelle/sohle32.js',import.meta.url),'utf8');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const {turnBudget35,hold35,transfer35,clearance35}=new Function('clamp','wrap',code+';return {turnBudget35,hold35,transfer35,clearance35}')(clamp,wrap);
test('Kein Abheben der letzten Pfote und höchstens eine Übergabe je Takt',()=>{
 for(let mask=0;mask<16;mask++){
  const f=Array.from({length:4},(_,i)=>({t:.42,stance:!!(mask&1<<i),worldYaw32:.781-.001*i}));
  const n=f.filter(x=>x.stance).length;
  assert.equal(transfer35(f,0),n>1);
  assert.equal(f.filter(x=>x.stance).length,n-Number(n>1));
  if(n>1)assert.ok(f.find(x=>x.u===.055&&x.off===.42))
 }
});
test('Vorzeichen, Begrenzung und Winkelumlauf in 8032 Posen',()=>{
 for(const origin of [-Math.PI+.001,0,.23,Math.PI-.001])for(const side of [-1,1]){
  for(let j=0;j<1004;j++){
   const diff=(2*j/1003-1)*Math.PI/4;
   const paw={stance:true,worldYaw32:wrap(origin+diff)};
   const v=turnBudget35([paw],origin,.15*side);
   assert.ok(v*side>=.033-1e-12&&v*side<=.15);
   assert.ok(Math.abs(diff-v)<=Math.PI/4+.033+1e-10);
   if(Math.abs(diff-.15*side)<=Math.PI/4)assert.equal(v,.15*side);
   assert.equal(turnBudget35([{...paw,stance:false}],origin,.15*side),.15*side)
  }
 }
});
test('Phasenreserve beschleunigt nur die nötige Übergabe',()=>{
 const f=[{stance:true,worldYaw32:-Math.PI/4+.15}];
 assert.ok(Math.abs(hold35(f,0,.15,5)-1)<1e-9);
 assert.equal(hold35(f,0,-.15,5),5);
 assert.equal(hold35(f,0,0,5),5);
 assert.equal(hold35([...f,{stance:true,worldYaw32:.4}],0,.15,5),5)
});
test('Bodenreserve ist an beiden Enden null und nur für freie Pfoten aktiv',()=>{
 const q=(u,x={})=>clearance35({speed:3,paws:[{u,...x}]},0);
 assert.ok(q(0)===0&&q(1)<1e-12);assert.equal(q(.5),.018);
 for(const x of [{stance:true},{catch34:true}])assert.equal(q(.5,x),0);
 assert.equal(clearance35({speed:3,rest:true,paws:[{u:.5}]},0),0)
});
