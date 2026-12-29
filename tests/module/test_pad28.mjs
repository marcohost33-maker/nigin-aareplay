// Exercise the real disconnect path without device emulation or a display.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../../quelle/pad21.js',import.meta.url),'utf8');
const src=s.slice(0,s.indexOf('// Buttons that went down'));
function verify(code){
 const build=new Function('owned',`
 let waiting20='e',armed20=true,activePad='slot',oldButtons=[true],padReady=true,jump=.11;
 let walk22={fromPad:owned},guidedByPad28=owned,following=true,sprint22=true;
 const dlg={open:false},check20=null,stopGuide=()=>following=false,stopWalk22=()=>walk22=null;
 const tip=()=>{},showPads20=tip;let drop;
 const addEventListener=(type,fn)=>{if(type==='gamepaddisconnected')drop=fn};
 const a={id:'A',index:0,connected:true,mapping:'standard',buttons:[{pressed:false}],axes:[0,0,0,0]};
 const b={...a,id:'B',index:1};let pad=a;
 const navigator={getGamepads(){if(pad==='error')throw Error();return [null,pad]}};
 ${code}
 padJump28=padSprint28=owned;padNow21();
 return {a,b,event:g=>drop({gamepad:g}),poll:p=>{pad=p;return padNow21()},
 state:()=>[!!walk22,following,sprint22,jump,padReady,activePad,oldButtons.length,waiting20,armed20]}
 `);
 for(const own of [false,true])for(const mode of ['event','swap','missing','flag','denied']){
  const t=build(own),{a,b}=t;
  const baseline=t.state();t.event(b);assert.deepEqual(t.state(),baseline);
  a.buttons[0].pressed=true;
  if(mode==='event')t.event(a);
  else assert.equal(t.poll(({swap:b,missing:null,flag:{...a,connected:false},denied:'error'})[mode]),undefined);
  assert.deepEqual(t.state(),[!own,!own,!own,own?0:.11,false,null,0,null,false]);
  assert.equal(t.poll(a),undefined);
  a.buttons[0].pressed=false;a.axes[2]=-.171;assert.equal(t.poll(a),undefined);
  a.axes[2]=.17;assert.equal(t.poll(a),a);
  a.buttons[0].pressed=true;assert.equal(t.poll(a),a);
 }
}
verify(src);
for(const [a,b] of [
 ['&&g.connected!==false',''],['e.gamepad?.index===slot28.index','true'],
 ['if(padJump28)','if(true)'],['if(guidedByPad28)','if(false)'],
 ['if(padSprint28)','if(false)'],['if(walk22?.fromPad)','if(true)'],
 ['||!p.axes.every(a=>Math.abs(a)<=.17)',''],['p.buttons.some(b=>b.pressed)||',''],
 ['waiting20=null;',''],['p.index!==slot28.index||p.id!==slot28.id','false']
]){
 const broken=src.replace(a,b);assert.notEqual(broken,src);assert.throws(()=>verify(broken),{code:'ERR_ASSERTION'});console.log('Erkannt',a)
}
