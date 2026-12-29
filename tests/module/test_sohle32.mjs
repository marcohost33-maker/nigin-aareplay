import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=name=>readFileSync(new URL('../../quelle/'+name,import.meta.url),'utf8');
const code=src('sohle32.js'),rig=src('katze.js');
const build=(s=code)=>new Function('clamp','wrap',
 src('ap.js').split('\n')[1]+'\n'+rig.split('\n')[2]+'\n'+s+'\nreturn {plantYaw32,soleFrame32,soleWeights32}')(
 (a,l,h)=>Math.max(l,Math.min(a,h)),a=>Math.atan2(Math.sin(a),Math.cos(a)));
const {plantYaw32,soleFrame32,soleWeights32}=build();
const norm=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const rot=([x,y,z],a)=>[x*Math.cos(a)-z*Math.sin(a),y,z*Math.cos(a)+x*Math.sin(a)];
function check(api){
 let n=0;
 for(const heading of [-3.12,0,1.65,3.14])for(const dx of [-.9,0,.9])for(const dz of [-.9,0,.9]){
  const foot={stance:true,u:0},normal=[dx,1,dz];let saved;
  for(const turn of [0,.02,.2,.61,-.7,.32]){
   const h=Math.atan2(Math.sin(heading+turn),Math.cos(heading+turn));
   api.plantYaw32(foot,h);
   const frame=api.soleFrame32([.16,.05,.3],rot(normal,-h),foot.twist32);
   const basis=frame.basis.map(v=>rot(v,h));saved??=basis;
   for(let i=0;i<3;i++)assert.ok(norm(basis[i],saved[i])<1e-10);
   n++
  }
 }
 assert.equal(n,216)
}
test('216 Standposen halten dieselbe Weltbasis, auch über die Winkelgrenze',()=>check(build()));
test('Falsche Drehrichtung und verlorene Bindung sind erkennbar',()=>{
 for(const [a,b] of [['Math.sin(twist)','-Math.sin(twist)'],['heading+foot.twist32','heading']]){
  const bad=code.replace(a,b);assert.notEqual(code,bad);assert.throws(()=>check(build(bad)),{code:'ERR_ASSERTION'})
 }
});
test('Bei starker Verdrehung nachgeben, nach dem Abheben weich lösen und neu binden',()=>{
 const f={stance:true,u:0};
 plantYaw32(f,0);plantYaw32(f,1.8);assert.equal(f.twist32,-Math.PI/4);
 f.stance=false;f.u=.1;plantYaw32(f,2);assert.ok(f.twist32<0&&f.twist32>-.6);
 f.u=1;plantYaw32(f,2.4);assert.ok(f.twist32===0);
 f.stance=true;plantYaw32(f,2.6);assert.equal(f.worldYaw32,2.6)
});
test('391 echte Sohlenpunkte bleiben zugeordnet, Summe eins, oberes Netz unverändert',()=>{
 const a=JSON.parse(rig.split('const skinAsset=')[1].split(';')[0]).high;
 const f=k=>new Float32Array(Uint8Array.from(Buffer.from(a[k],'base64')).buffer);
 const mesh={v:f('v'),j:Uint8Array.from(Buffer.from(a.j,'base64')),w:f('w')};
 const old=f('w');soleWeights32(mesh);
 const count=[0,0,0,0];
 for(let i=0;i<mesh.v.length/3;i++){
  let sum=0;
  for(let k=4*i;k<4*i+4;k++){
   const w=mesh.w[k],y=mesh.v[3*i+1],leg=(mesh.j[k]-6)/3;
   sum+=w;assert.ok(w>=0&&w<=1);
   if(y>=.106)assert.equal(w,old[k]);
   if(y<=.036&&Number.isInteger(leg)&&leg>=0&&leg<4&&old[k]>.45){
    assert.equal(w,1);count[leg]++
   }
  }
  assert.ok(Math.abs(sum-1)<2e-6,'Vertex '+i)
 }
 assert.deepEqual(count,[94,100,97,100])
});
