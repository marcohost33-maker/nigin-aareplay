import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const f=readFileSync(new URL('../../quelle/twin.js',import.meta.url),'utf8');
const fragment=f.slice(f.indexOf('function stickDriver'),f.indexOf('const walkStick='));
const blick=readFileSync(new URL('../../quelle/blick32.js',import.meta.url),'utf8');
function check(src){
 const newDriver=new Function(`
 const lost=false,dlg={open:false},clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),c={focus(){}};
 const $=()=>({value:12}),pace23=x=>x*10,JOG23=4.05;
 let sx=0,sy=0,now=10,latch22=true,starts=0,stops=0,owns=0;
 const performance={now:()=>now};
 const startWalk22=()=>starts++,stopWalk22=()=>stops++;
 const handlers=new Map(),addEventListener=(k,cb)=>handlers.set(k,cb),removeEventListener=k=>handlers.delete(k);
 const el={dataset:{},id:'apPad',classList:{add(){},remove(){}},firstElementChild:{style:{}},getBoundingClientRect(){return {width:100,height:100,left:0,top:0}},setPointerCapture(){owns++},hasPointerCapture(){return owns>0},releasePointerCapture(){owns--}};
 ${blick.slice(0,blick.indexOf('function nudge32'))}
 ${src}
 const input=stickDriver(el,.135,(x,y)=>{sx=x;sy=y});
 return {el,input,emit:(name,p={})=>{
  const e={type:name,preventDefault(){},button:0,buttons:1,pointerType:'touch',pointerId:1,clientX:50,clientY:5,...p};
  if(el['on'+name])el['on'+name](e);else handlers.get(name)?.(e)
 },later:()=>now+=701,state:()=>[input.active,starts,stops,owns,handlers.size,Math.hypot(sx,sy)]}
 `);
 const {input,emit,state,later}=newDriver();
 emit('pointerdown');emit('mousedown');
 assert.deepEqual(state(),[true,0,1,1,0,1]);
 emit('pointerdown',{pointerId:2});emit('pointerup',{pointerId:2});
 assert.deepEqual(state(),[true,0,1,1,0,1]);
 emit('pointercancel');emit('mousedown');assert.deepEqual(state(),[false,0,1,0,0,0]);
 later();emit('mousedown',{sourceCapabilities:{firesTouchEvents:true}});assert.equal(input.active,false);
 emit('mousedown');emit('mousemove',{clientY:50});assert.deepEqual(state(),[true,0,2,0,3,0]);
 emit('mousemove',{buttons:0});assert.deepEqual(state(),[false,0,2,0,0,0]);
 emit('mousedown');emit('mouseout',{relatedTarget:null});assert.deepEqual(state(),[false,0,3,0,0,0]);
 emit('mousedown');emit('mouseup',{button:1});assert.equal(input.active,true);
 emit('mouseup');emit('mouseup');assert.deepEqual(state(),[false,1,4,0,0,0]);
 emit('mousedown');input.reset();emit('mouseup');assert.deepEqual(state(),[false,1,5,0,0,0]);
 emit('pointerdown',{pointerType:'mouse'});emit('mousedown');emit('pointerup',{pointerType:'mouse'});emit('mouseup');
 assert.deepEqual(state(),[false,2,6,0,0,0])
}
check(fragment);
for(const [a,b] of [
 ["||performance.now()-lastTouch28<700",""],["||e.sourceCapabilities?.firesTouchEvents",""],
 ["if(!e.relatedTarget)reset(mouse28)","if(false)reset(mouse28)"],
 ["if(!(e.buttons&1))","if(false)"],["if(e.button===0)finish28","finish28"],
 ["removeEventListener('mouseup',upMouse28,true)",""],["e.type==='pointerup',e","true,e"]
]){
 const broken=fragment.replace(a,b);assert.notEqual(fragment,broken);assert.throws(()=>check(broken),{code:'ERR_ASSERTION'});
 console.log('Erkannt',a)
}
