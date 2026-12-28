import assert from 'node:assert/strict';
import {bendStep,midStanceTarget,swingHeight} from './kontakt.mjs';
assert.equal(bendStep(0,9,1/60),1);
assert.equal(bendStep(1,0,1/60),.875);
assert.equal(bendStep(0,0,1/60),0);
assert(Math.abs(swingHeight(1,.5)-.051)<1e-10);
assert.equal(swingHeight(0,.5),.095);
assert.deepEqual(midStanceTarget(0,0,0,0,0,.16,.3),[.16,.3]);
assert.throws(()=>swingHeight(1,-1),RangeError);
for(let i=0;i<720;i++){
 const [x,z]=midStanceTarget(7,-3,i/19,9,.085,.16,.3);
 assert(Math.abs(x-.16)<=.158001&&Math.abs(z-.3)<=.280001);
}
console.log('7 checks and 720 directions OK');
