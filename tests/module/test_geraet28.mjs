// No renderer. Feed known frame times to the original device-check state machine.
// This is a logic check only. The browser suite additionally tests completed WebGL work.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>readFileSync(new URL('../../quelle/'+f,import.meta.url),'utf8');
const s=read('pruef20.js'),display=read('display.js');
const code=[s.slice(s.indexOf('function hold20'),s.indexOf('function walk20')),
 s.slice(s.indexOf('function shown20'),s.indexOf('function end20')),
 s.slice(s.indexOf('function report20'),s.indexOf("$('start20').onclick")),
 display.slice(display.indexOf('function percentile'),display.indexOf('function timeSample'))
].join('\n');
function check(src){
 const run=new Function('span','duration','cancel',`
 let now=0,span20=span,reads=0,result=null,draws=0;
 const performance={now:()=>now},softOn=false,c={width:320,height:240},modes20=[['light','Leicht']];
 const text20=v=>v.toFixed(1),gl={readPixels(){now+=duration;reads++}},renderStatus=()=>'light';
 const q={mode:'light',name:'Leicht',view:'Kiesweg',work:[]};
 let check20={at:0,list:[q],phase:'rest',since:0,tick:0,seen:0,gaps:[],pixel:[]};
 function end20(reason){result=report20(check20,reason);check20=null}
 ${src}
 while(check20&&draws<5000){
  now+=17;
  if(hold20())continue;
  draws++;shown20();
  if(cancel&&draws===5&&check20)end20('Pause')
 }
 return {result,reads,draws,work:q.work}
 `);
 for(const ms of [3500,7000,13000,16])for(const span of [1,.12]){
  const r=run(span,ms,false);
  assert.ok(r.result);assert.equal(r.reads,r.draws);assert.ok(r.work.length>=3);
  assert.ok(r.work.every(x=>x===ms));assert.ok(r.result.text.includes('('+r.work.length+')'));
  if(ms>3000)assert.equal(r.work.length,ms===3500?4:3);
  assert.match(run(span,ms,true).result.verdict,/unvollständig/)
 }
}
check(code);
for(const [a,b] of [['q=>q.work.length>=3','q=>q.work.length>=5'],['if(q.work.length<3||(','if(('],['if(!softOn)gl.readPixels','if(false)gl.readPixels']]){
 const changed=code.replace(a,b);assert.notEqual(changed,code);
 assert.throws(()=>check(changed),{code:'ERR_ASSERTION'});console.log('Erkannt',a)
}
