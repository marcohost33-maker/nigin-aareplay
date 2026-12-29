import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=f=>readFileSync(new URL('../../quelle/'+f+'.js',import.meta.url),'utf8');
const base=source('zeiten28'),display=source('display');
const actual=base.slice(0,base.indexOf('function showRun28'))+display.slice(0,display.indexOf('function showTimes'))+
 display.slice(display.indexOf('function resetTimes'),display.indexOf("$('apClearTime')"));
function make(code){
 return new Function(`let renderSwaps=0,last=0,accumulator=0,dropped=0,told22=false;
 const S={quality:1},cpuOnly=false,cpuStats={},skinStats={},streamInfo=()=>null,
 renderer='full',renderStatus=()=>renderer,lastSoftFaces=0,softOn=false,c={width:1,height:1},
 automatic=false,autoSlow=false,track10=()=>{},pace22={add(){}},top22=()=>1,floor22=()=>0,showTimes=()=>{};
 ${code}
 return {add:timeSample,read:reportTimes,reset:resetTimes}`)()
}
function check(code){
 const m=make(code),empty=m.read();
 assert.equal(empty.session28.peakMs,null);assert.equal(empty.medianMs,null);
 for(const x of [0,-1,Infinity,null,NaN,'16'])m.add(x);
 assert.deepEqual(m.read(),empty);
 const limits=[1000/60,20,1000/30,50,100,250];
 const edge=limits.flatMap(n=>[n-1e-7,n,n+1e-7]);
 let s=5781;
 for(const n of [1,18,3599,3600,3601,7217,200000]){
  m.reset();const a=[];
  for(let i=0;i<n;i++){
   s=(Math.imul(s,1664525)+1013904223)>>>0;
   const x=i<edge.length?edge[i]:Math.round((s/2**32)**6*580)+1;
   a.push(x);m.add(x)
  }
  const end=m.read(),q=end.session28;
  assert.equal(end.frames,n);assert.deepEqual(end.intervalsMs,a.slice(-3600));
  assert.equal(end.windowSize,Math.min(n,3600));
  assert.equal(q.peakMs,a.reduce((x,y)=>Math.max(x,y)));
  const counts=limits.map(bound=>a.filter(x=>x<=bound).length).concat(n);
  assert.deepEqual(q.bins,counts.map((c,i)=>c-(counts[i-1]||0)));
  assert.deepEqual(q.upperMs,[...limits,null]);
  for(const k of [20,50,100,250])assert.equal(q['over'+k],a.filter(x=>x>k).length);
  assert.equal(end.over250ms,q.over250);
  const series=a.map(x=>+(x>50)).join('').split('0');
  assert.equal(q.maxStreak50,series.reduce((n,w)=>Math.max(w.length,n),0));
  const tail=a.slice(-3600).sort((x,y)=>x-y);
  assert.equal(end.p95Ms,tail[Math.floor((95*tail.length+99)/100)-1]);
  q.bins[0]=-1;q.upperMs[0]=0;
  assert.ok(m.read().session28.bins[0]>=0);assert.equal(m.read().session28.upperMs[0],limits[0]);
  m.reset();assert.deepEqual(m.read(),empty)
 }
}
check(actual);
for(const [a,b] of [['ms>bounds28[i]','ms>=bounds28[i]'],['ms>50?','ms>=50?'],['[...b]','b'],['record28(ms);',''],['long28=freshTimes28();\n Object.assign','Object.assign'],['b[4]+b[5]+b[6],over100','b[5]+b[6],over100'],['concat(t.all.slice(0,t.next))','concat(t.all.slice(0,0))']]){
 const broken=actual.replace(a,b);assert.notEqual(broken,actual);
 assert.throws(()=>check(broken),{code:'ERR_ASSERTION'});console.log('Erkannt',a)
}
const line=source('twin').split('\n').find(x=>x.startsWith('function edge28'));
function pulses(s){
 const edge=new Function('const JOG23=4.05;'+s+';return edge28')();
 let high=false,pulses=0;
 for(const v of [0,5.1,...Array.from({length:80},(_,i)=>i%2?5.04:5.06),4.5,5.15,0]){
  const next=edge(v,high);pulses+=+(next&&!high);high=next
 }
 return pulses
}
assert.equal(pulses(line),2);assert.ok(pulses(line.replace('wasFast?.55:1','1'))>30);
console.log('2 statt mehr als 30 Impulse in der synthetischen Grenzfolge');
