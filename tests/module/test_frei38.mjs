import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../../quelle/sohle32.js',import.meta.url),'utf8');
const {ease38,sweep38,release37}=new Function('clamp','wrap',src+';return {ease38,sweep38,release37}')((x,l,h)=>Math.max(l,Math.min(h,x)),x=>Math.atan2(Math.sin(x),Math.cos(x)));
test('Freier Schritt hat flache Grenzen und symmetrische Kurve',()=>{
 let last=0;
 for(let i=0;i<=1000;i++){
  const t=i/1000,q=ease38(t);
  assert.ok(q>=last&&q<=1);last=q;
  assert.ok(Math.abs(q+ease38(1-t)-1)<1e-12)
 }
 assert.equal(ease38(-1),0);assert.equal(ease38(2),1)
});
test('Keine Restkorrektur bei deaktivierter Bewegung, Fang, Aufsetzen oder ohne Start',()=>{
 for(const obj of [{stance:true},{catch34:true},{u:1},{startX36:undefined},{}]){
  // Kleiner Schritt am Anfang: ohne die Sperre entsteht aus denselben Werten ein Versatz.
  const base={u:0,wx:.03,wz:.02,startX36:0,startZ36:0,lagX38:-.02,lagZ38:-.02},f={...base,...obj};
  sweep38(f,Object.keys(obj).length>0);
  assert.equal(f.lagX38,0);assert.equal(f.lagZ38,0);
  sweep38(base,true);assert.ok(Math.hypot(base.lagX38,base.lagZ38)>.01,'Gegenstück ohne Sperre')
 }
});
test('Korrektur ist drehinvariant und lässt das Ziel unverändert',()=>{
 for(let j=0;j<24;j++){
  const c=Math.cos(j),s=Math.sin(j),d=.04,f={u:0,startX36:21,startZ36:-10,wx:21+c*d,wz:-10+s*d},{wx,wz}=f;
  sweep38(f,true);
  assert.ok(Math.hypot(f.lagX38+c*.034,f.lagZ38+s*.034)<1e-10);
  assert.equal(f.wx,wx);assert.equal(f.wz,wz)
 }
});
test('Grosse Schritte erhalten keinen zusätzlichen Versatz',()=>{
 for(const u of [0,.01,.1,.2,.5,.999])for(const d of [.10,.15,.4,1]){
  const f={u,startX36:0,startZ36:0,wx:d,wz:0};
  sweep38(f,true);assert.equal(Math.hypot(f.lagX38,f.lagZ38),0)
 }
});
test('Kleine Schritte werden stetig freigegeben und nicht umgekehrt',()=>{
 for(let j=0;j<=500;j++)for(let i=0;i<=100;i++){
  const d=j*.00025,u=i/100,f={u,startX36:0,startZ36:0,wx:0,wz:d};
  sweep38(f,true);
  const lag=-f.lagZ38;
  assert.ok(lag>=0&&lag<=d&&lag<=.108*ease38((.10-d)/.060)+1e-10);
  if(d>=.1||u>=.36)assert.ok(!lag);
  if(u===0&&d>.006&&d<=.04)assert.ok(Math.abs(d-lag-.006)<1e-10)
 }
});
test('Die Begrenzung gilt nur für die erste Wiederholung einer späten Phase',()=>{
 for(const s of [-1,1]){
  const f={u:.999,prevU38:.999,heading37:0,twist32:0};
  release37(f,s*.15,s*.525,true);
  assert.ok(Math.abs(f.twist32+s*.03)<1e-12);
  release37(f,s*.3,s*.525,true);
  assert.ok(Math.abs(f.twist32-s*.525)<.001);
  f.u=.998;release37(f,s*.45,s*.525,true);
  assert.equal(f.paused38,false);
  release37(f,s*.6,0,true);assert.equal(f.paused38,true);
  f.stance=true;release37(f,s*.7,0,true);assert.equal(f.paused38,false)
 }
});
test('Beim Wiederanlaufen folgt der Weltwinkel dem kürzeren Weg',()=>{
 for(const sign of [-1,1]){
  const f={u:.94,prevU38:.94,heading37:sign*(Math.PI-.01),twist32:0};
  release37(f,-sign*(Math.PI-.01),.5*sign,true);
  const delta=Math.atan2(Math.sin(f.heading37-sign*(Math.PI-.01)),Math.cos(f.heading37-sign*(Math.PI-.01)));
  assert.ok(Math.abs(delta-sign*.12)<1e-9)
 }
});
