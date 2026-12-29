let edge23=false;
// Hysteresis only for the pulse and ring. Movement still uses the continuous stick value.
function edge28(pace,wasFast){return pace>JOG23+(wasFast?.55:1)}
// One pointer per stick. The camera holds an angular velocity until release.
function stickDriver(el,base,apply,practice=false){
 const mouse28=Symbol('mouse');
 let owner=null,lastTouch28=-Infinity;
 function reset(id=owner){
  if(owner===null||owner!==id)return;
  owner=null;delete el.dataset.blick;apply(0,0);el.classList.remove('pressed');el.firstElementChild.style.transform='';
  if(id===mouse28){
   removeEventListener('mousemove',moveMouse28,true);
   removeEventListener('mouseup',upMouse28,true);
   removeEventListener('mouseout',leaveMouse28,true)
  }else if(el.hasPointerCapture(id))el.releasePointerCapture(id)
 }
 function update(e,id=e.pointerId){
  if(id!==owner)return;
  const r=el.getBoundingClientRect(),radius=.4*Math.min(r.width,r.height);
  if(radius<=0){reset();return}
  const x=(e.clientX-r.left-r.width*.5)/radius,y=(e.clientY-r.top-r.height*.5)/radius;
  const dead=Number($('dead17').value)/100||base;
  const len=Math.hypot(x,y),amount=clamp((len-dead)/(1-dead),0,1);
  const u=x/(len||1),v=y/(len||1);
  apply(u*amount,v*amount);preview33(el,u*amount,v*amount);
  const travel=radius*Math.min(len,1);
  el.firstElementChild.style.transform='translate('+u*travel+'px,'+v*travel+'px)'
  if(practice)inspect17(e)
 }
 // Some hybrid contexts deliver mouse events without a matching pointer stream.
 // Never let a synthetic compatibility mouse event claim a touch or a second stick.
 function moveMouse28(e){
  if(!(e.buttons&1)){reset(mouse28);return}
  update(e,mouse28)
 }
 function upMouse28(e){if(e.button===0)finish28(mouse28,true,e)}
 function leaveMouse28(e){if(!e.relatedTarget)reset(mouse28)}
 if(!practice)el.onmousedown=e=>{
  if(owner!==null||lost||dlg.open||e.button!==0||e.sourceCapabilities?.firesTouchEvents||performance.now()-lastTouch28<700)return;
  e.preventDefault();
  if(el.id==='apPad')stopWalk22();
  owner=mouse28;el.classList.add('pressed');
  addEventListener('mousemove',moveMouse28,true);
  addEventListener('mouseup',upMouse28,true);
  addEventListener('mouseout',leaveMouse28,true);
  update(e,mouse28);c.focus({preventScroll:true})
 };
 el.onpointerdown=e=>{
  if(e.pointerType==='touch')lastTouch28=performance.now();
  if(owner!==null||lost||e.button!==0)return;
  if(practice){
   if(!dlg.open||!training17.open||$('sheet1').hidden||e.pointerType!=='touch')return
  }else if(dlg.open)return;
  e.preventDefault();
  try{el.setPointerCapture(e.pointerId)}catch{return}
  if(el.id==='apPad')stopWalk22();
  owner=e.pointerId;el.classList.add('pressed');update(e);if(!practice)c.focus({preventScroll:true})
 };
 el.onpointermove=e=>{
  if(e.pointerType==='mouse'&&!(e.buttons&1)){reset(e.pointerId);return}
  update(e)
 };
 function finish28(id,released,e){
  if(owner!==id)return;
  if(released&&el.id==='apCam'&&stepLook32){
   update(e,id);
   if(owner===id)nudge32(cx,cy)
  }
  const len=Math.hypot(sx,sy),go=latch22&&el.id==='apPad'&&released&&len>=.5&&{x:sx/len,z:-sy/len,run:pace23(len)>JOG23+1,pace:pace23(len)};
  reset(id);if(practice)inspect17(e);if(go)startWalk22(go,true)
 }
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(e.pointerType==='touch')lastTouch28=performance.now();
  finish28(e.pointerId,e.type==='pointerup',e)
 };
 el.oncontextmenu=e=>e.preventDefault();
 return {reset,get active(){return owner!==null},owns:id=>owner===id}
}
const walkStick=stickDriver($('apPad'),.135,(x,y)=>{
 sx=x;sy=y;const fast=edge28(pace23(Math.hypot(x,y)),edge23);
 if(fast!==edge23){edge23=fast;$('apPad').classList.toggle('sprint',fast);if(fast)buzz23(9)}
});
const cameraStick=stickDriver($('apCam'),.14,(x,y)=>{
 const factor=gain33(x,y);
 cx=x*factor;cy=y*factor
});
$('ring35').onchange=e=>{
 cameraStick.reset();
 $('apCam').classList.toggle('quiet35',e.target.value==='touch')
};
$('camSpeed').onchange=e=>cameraSpeed=Number(e.target.value);
$('inverted').onclick=e=>{
 invertY=!invertY;
 e.currentTarget.setAttribute('aria-pressed',String(invertY));
 label('axisState',invertY?'Ein':'Aus')
};
function releaseSticks(){
 stopTest17();walkStick.reset();cameraStick.reset();clearActions();
 sx=sy=cx=cy=0;
 const id=look?.id;look=null;
 if(id!=null&&lookEl.hasPointerCapture(id))lookEl.releasePointerCapture(id)
}
let prevWidth=innerWidth,prevHeight=innerHeight;
addEventListener('resize',()=>{
 if(prevWidth===innerWidth&&prevHeight===innerHeight)return;
 prevWidth=innerWidth;prevHeight=innerHeight;
 releaseSticks();
 if(!forcedTouch)touch(matchMedia('(pointer:coarse)').matches||innerWidth<730)
});
// Non-primary contacts do not reliably synthesize click. Activate once on release, only the jump on contact.
const keyContacts=new Map();
function clearActions(){
 for(const [id,button] of keyContacts){
  button.classList.remove('pressedKey');
  if(button.hasPointerCapture(id))button.releasePointerCapture(id)
 }
 keyContacts.clear()
}
for(const b of hud.querySelectorAll('[data-ap]')){
 let lastTouch=-Infinity;
 b.onpointerdown=e=>{
  if(e.pointerType!=='touch'||dlg.open||lost||b.classList.contains('pressedKey'))return;
  e.preventDefault();lastTouch=performance.now();
  try{b.setPointerCapture(e.pointerId)}catch{return}
  keyContacts.set(e.pointerId,b);b.classList.add('pressedKey');
  // A jump has to come with the finger, not after it. How long it stays decides how high.
  if(b.dataset.ap===' '){act(' ');c.focus({preventScroll:true})}
 };
 b.onpointercancel=b.onlostpointercapture=b.onpointerup=e=>{
  if(keyContacts.get(e.pointerId)!==b)return;
  lastTouch=performance.now();keyContacts.delete(e.pointerId);b.classList.remove('pressedKey');
  if(b.dataset.ap===' '){release23();return}
  const r=b.getBoundingClientRect();
  if(e.type==='pointerup'&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){
   act(b.dataset.ap);c.focus({preventScroll:true})
  }
 };
 b.onclick=e=>{
  if(e.pointerType==='touch'||e.detail>0&&performance.now()-lastTouch<700)return;
  act(b.dataset.ap)
 }
}
