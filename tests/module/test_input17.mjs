import assert from 'node:assert/strict';
import {stickVector,projectXYW} from './input17.mjs';
for(const dead of [.08,.135,.14,.22]){
 for(let i=0;i<360;i++){
  const a=i*Math.PI/180;
  for(const r of [0,.01,.1,.14,.18,.22,.55,.75,1,1.1,12]){
   const x=12*r*Math.cos(a),y=12*r*Math.sin(a);
   const [u,v]=stickVector(x,y,12,dead);
   assert(Math.abs(Math.hypot(u,v)-Math.max(0,Math.min(1,(r-dead)/(1-dead))))<1e-12);
   assert(Math.abs(x*v-y*u)<1e-10)
  }
 }
}
for(const args of [[1,1,1,1],[1,1,0,0],[NaN,1,1,0],[1,1,1,-.2]])assert.throws(()=>stickVector(...args),RangeError);
const a=new Float32Array([1,2,3,0,-4,5,-6,0]),m=new Float64Array([1,0,0,0,0,1,0,0,0,0,1,-1,1,2,0,0]),p=new Float64Array(6);
assert.equal(projectXYW(a,4,2,m,p),2);
assert.deepEqual([...p],[2,4,-3,-3,7,6]);
for(const args of [[a,4,3,m,p],[a,2,2,m,p],[a,4,2,m,m],[a,4,2,m,p.subarray(1)]])assert.throws(()=>projectXYW(...args),RangeError);
console.log('15840 vectors and projection boundaries OK');
