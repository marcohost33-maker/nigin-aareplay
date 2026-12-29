import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const get=name=>readFileSync(new URL('../../quelle/'+name+'.js',import.meta.url),'utf8');
const {lead33,plantYaw32}=new Function('clamp','wrap',get('sohle32')+';return {lead33,plantYaw32}')(
 (v,l,h)=>Math.min(h,Math.max(l,v)),a=>Math.atan2(Math.sin(a),Math.cos(a)));
test('Kurve vorbereiten, bei Stillstand, Widerspruch und Sprung neutral',()=>{
 const pose=(h,a,t)=>({speed:3,h,turn:t,vx:3*Math.sin(h+a),vz:-3*Math.cos(h+a)});
 for(const h of [-Math.PI,0,Math.PI-.01])for(const side of [-1,1]){
  const p=pose(h,side*.7,side*.1);
  assert.ok(Math.abs(lead33(p)-side*.35)<1e-12);
  for(const x of [{air:true},{speed:.02},{turn:0},{turn:-p.turn}])assert.equal(lead33({...p,...x}),0);
  assert.equal(lead33({...p,turn:side*.25}),side*.525);
  assert.ok(Math.abs(lead33(pose(h,side*.03,side*.1))-side*.03)<1e-9)
 }
});
test('Standachse kann nach Aufsetzen nicht umgelenkt werden',()=>{
 const f={stance:true,u:0};plantYaw32(f,.1,.2);
 for(const angle of [.2,.4,.6,.7]){
  plantYaw32(f,angle,-.3);assert.ok(Math.abs(f.worldYaw32-.3)<1e-12)
 }
 f.stance=false;f.u=1;plantYaw32(f,.7,-.2);assert.equal(f.twist32,-.2);
 f.stance=true;plantYaw32(f,.7);assert.equal(f.worldYaw32,.7)
});
test('Vorschau und Impuls verwenden dieselbe Schwelle und dieselbe Blickhöhe',()=>{
 const el={id:'apCam',dataset:{}},cfg=get('blick32').split('function padLook32')[0];
 const check=new Function('el','invertY',cfg+`
 let yaw=0,pitch=.5,dlg={open:false},lost=false,check20=false;
 const pi=Math.PI,wrap=a=>a,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
 stepLook32=Math.PI/6;
 return (x,y)=>{yaw=0;pitch=.5;const f=gain33(x,y);preview33(el,x,y);nudge32(x*f,y*f);return [el.dataset.blick,yaw,pitch-.5]}
 `);
 for(const inverted of [false,true]){
  const step=check(el,inverted);
  for(const [x,y,text] of [[0,0,'Stopp'],[.45,0,'Stopp'],[.5,0,'→ 30°'],[-1,0,'← 30°'],[0,1,inverted?'↑ 15°':'↓ 15°']]){
   const [label,a,b]=step(x,y);assert.equal(label,text);
   assert.ok(Math.abs(Math.abs(a+b)-(text==='Stopp'?0:y?Math.PI/12:Math.PI/6))<1e-10);
   if(y)assert.equal(Math.sign(b),inverted?-1:1)
  }
 }
});
