// Local trusted Aareplay builds only. Replays the clock, never the game or its renderer.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {GAME,ROOT} from '../tools/pruefen.mjs';
const old=readFileSync(process.argv[2],'utf8'),next=readFileSync(ROOT+'/'+GAME,'utf8');
const hash=s=>createHash('sha256').update(s).digest('hex');
assert.equal(hash(old),'7caffb3745824dc18a5d274773f53ea23af616d22eb39b7970af2b246481aca5');
assert.equal(hash(next),readFileSync(ROOT+'/SHA256SUMS.txt','utf8').split(' ')[0]);
function model(s){
 const cap=s.slice(s.lastIndexOf('function cap('),s.lastIndexOf('function light(next)'));
 const frame=s.split('function r97Frame(now){')[1].split('if(r59Benchmark){')[0];
 const time=frame.split('if(AP.paused()){')[1].split('return;}')[1].split('if(r59Benchmark&&')[0];
 const loop=frame.split('if(!S.started){accumulator=0;return}')[1].split('if(!S.motionPaused)')[0];
 const post=frame.slice(frame.lastIndexOf('}}')+2);
 return new Function('let dropped=0,photo=false,still40=false,FIXED=1/60,accumulator=0,n=0,last='+(s===old?'0':'null')+
 ';'+cap+';const AP={cap};return now=>{const xa25HadLast=last!==null;'+time+loop+'n++}'+post+'return n}')()
}
console.log('Basis',hash(old),'Neubau',hash(next));
console.log('Hz Start_ms alt_nach_60s neu_nach_60s Abweichungen_alt Abweichungen_neu');
let all=0,bad=0,errors=0;
for(const hz of [24,30,45,50,60,72,90,100,120,144,165,240])for(const start of [0,303.625,12345678.875]){
 const a=model(old),b=model(next);let aa=a(start),bb=b(start),x,y,m,k,d=0,e=0;
 assert.equal(aa,1);assert.equal(bb,1);
 for(let i=1;i<=hz*600;i++){
  const ms=start+1000*i/hz;x=a(ms)-aa;y=b(ms)-bb;
  if(i===hz*60){m=x;k=y}
  if(i%hz===0){const want=60*i/hz;d+=+(x!==want);e+=+(y!==want);all++}
 }
 console.log(hz,start,m,k,d,e);bad+=d;errors+=e
}
console.log('Sekundenränder',all,'Abweichungen alt',bad,'neu',errors);
assert.equal(errors,0);assert.ok(bad>0);
