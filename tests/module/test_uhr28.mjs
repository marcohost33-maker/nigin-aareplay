import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {GAME,ROOT} from '../../tools/pruefen.mjs';
const game=readFileSync(ROOT+'/'+GAME,'utf8');
const cap=game.match(/function cap\(previous,now\)\{[^}]+\}[^}]+\}/)[0];
const code=game.split('if(!S.started){accumulator=0;return}accumulator+=')[1].split('if(!S.motionPaused)')[0];
function model(){
 return new Function('let accumulator=0,dropped=0,photo=false,still40=false,FIXED=1/60;'+cap+
 ';const AP={cap};return (previous28,now)=>{let n=0;accumulator+='+code+
 'if(++n>7)throw Error("Mehr als sieben Schritte")}return [n,accumulator,dropped]}')()
}
let boundaries=0;
for(const hz of [24,30,45,50,60,72,90,100,120,144,165,240])for(const base of [0,303.625,12345678.875]){
 const call=model();let prev=base,count=0;
 assert.deepEqual(call(null,base),[1,0,0]);
 for(let k=1;k<=hz*600;k++){
  const now=base+k*1000/hz;count+=call(prev,now)[0];prev=now;
  if(k%hz===0){assert.equal(count,60*k/hz,hz+' Hz, t='+k/hz);boundaries++}
 }
}
let seed=12345,prior=0,total=0n,discard=0n,n=0,modelCall=model();
for(let i=0;i<100000;i++){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 const u=i<7?[1,116666,116667,10000,5000000,7000,16667][i]:1+seed%150000;
 const now=prior+u,[a,left,dropped]=modelCall(prior/1000,now/1000);prior=now;
 const credit=BigInt(u)*60n;
 total+=credit>7000000n?7000000n:credit;
 if(credit>7000000n)discard+=credit-7000000n;
 n+=a;assert.equal(BigInt(n),total/1000000n);assert.equal(BigInt(left),total%1000000n);
 assert.ok(Math.abs(dropped-Number(discard)/60e6)<1e-8)
}
console.log(boundaries+' Sekundenränder und 100000 unregelmässige Abstände gegen unabhängige Ganzzahlreferenz OK');
