let edge23=false;
// One pointer per stick. The camera holds an angular velocity until release.
function stickDriver(el,base,apply,practice=false){
 let owner=null;
 function reset(id=owner){
  if(owner===null||owner!==id)return;
  owner=null;apply(0,0);el.classList.remove('pressed');el.firstElementChild.style.transform='';
  if(el.hasPointerCapture(id))el.releasePointerCapture(id)
 }
 function update(e){
  if(e.pointerId!==owner)return;
  const r=el.getBoundingClientRect(),radius=.4*Math.min(r.width,r.height);
  if(radius<=0){reset();return}
  const x=(e.clientX-r.left-r.width*.5)/radius,y=(e.clientY-r.top-r.height*.5)/radius;
  const dead=Number($('dead17').value)/100||base;
  const len=Math.hypot(x,y),amount=clamp((len-dead)/(1-dead),0,1);
  const u=x/(len||1),v=y/(len||1);
  apply(u*amount,v*amount);
  const travel=radius*Math.min(len,1);
  el.firstElementChild.style.transform='translate('+u*travel+'px,'+v*travel+'px)'
  if(practice)inspect17(e)
 }
 el.onpointerdown=e=>{
  if(owner!==null||lost||e.button!==0)return;
  if(practice){
   if(!dlg.open||!training17.open||$('sheet1').hidden||e.pointerType!=='touch')return
  }else if(dlg.open)return;
  e.preventDefault();
  try{el.setPointerCapture(e.pointerId)}catch{return}
  if(el.id==='apPad')stopWalk22();
  owner=e.pointerId;el.classList.add('pressed');update(e);if(!practice)c.focus({preventScroll:true})
 };
 el.onpointermove=update;
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(owner!==e.pointerId)return;
  const len=Math.hypot(sx,sy),go=latch22&&el.id==='apPad'&&e.type==='pointerup'&&len>=.5&&{x:sx/len,z:-sy/len,run:pace23(len)>JOG23+1,pace:pace23(len)};
  reset(e.pointerId);if(practice)inspect17(e);if(go)startWalk22(go,true)
 };
 el.oncontextmenu=e=>e.preventDefault();
 return {reset,get active(){return owner!==null}}
}
const walkStick=stickDriver($('apPad'),.135,(x,y)=>{
 sx=x;sy=y;const fast=pace23(Math.hypot(x,y))>JOG23+1;
 if(fast!==edge23){edge23=fast;$('apPad').classList.toggle('sprint',fast);if(fast)buzz23(9)}
});
const cameraStick=stickDriver($('apCam'),.14,(x,y)=>{
 const factor=.32+.68*Math.hypot(x,y);
 cx=x*factor;cy=y*factor
});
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
