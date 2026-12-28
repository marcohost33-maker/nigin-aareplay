// The viewport is measured in world metres. The backing canvas always stays at 1000 × 950.
const lens14={x:0,z:0,k:1,pan:false},canvas14=$('riverMap'),fingers14=new Map();
let dragged14=false,screen14=null;
function transform14(g){
 const v=lens14;
 g.translate(500,475);g.scale(1.25*v.k,1.25*v.k);g.translate(-v.x,-v.z)
}
function meter14(e){
 const b=canvas14.getBoundingClientRect(),s=Math.min(b.width/800,b.height/760);
 return {x:(e.clientX-b.left-b.width*.5)/s,z:(e.clientY-b.top-b.height*.5)/s}
}
function world14(q){
 const v=lens14;
 return {x:v.x+q.x/v.k,z:v.z+q.z/v.k}
}
function view14(x,z,k){
 const v=lens14;
 v.k=clamp(k,1,8);
 v.x=clamp(x,-400+400/v.k,400-400/v.k);v.z=clamp(z,-380+380/v.k,380-380/v.k);
 if(v.k===1)v.pan=false;
 canvas14.style.cursor=v.pan?'grab':'crosshair';
 $('zoomHome14').textContent=Number(v.k.toFixed(1)).toLocaleString('de-CH')+'×';
 $('zoomOut14').disabled=v.k<=1;$('zoomIn14').disabled=v.k>=8;
 $('pan14').disabled=v.k<=1;$('pan14').setAttribute('aria-pressed',String(v.pan));
 $('pan14').title=v.pan?'Nächster Tipp verschiebt die Karte':'Karte per Tipp verschieben';
 label('mapExplain',v.pan?'Tippe auf die neue Kartenmitte.':v.k>1?'Tippe für ein genaues Ziel. Mit der Zoomzahl zurück zur Übersicht.':'Tippe auf Land oder wähle einen Ort. Mit + vergrösserst du den Ausschnitt.');
 mapBase13=null;paint13()
}
function magnify14(up){
 canvas14.closest('.mapBody').scrollTop=0;const v=lens14,p=v.k===1?selected13||hero:v;
 view14(p.x,p.z,up?v.k*2:v.k/2)
}
function clearMapInput15(){
 const ids=[...fingers14.keys()];
 fingers14.clear();screen14=null;
 if(ids.length)dragged14=true;
 for(const id of ids)if(canvas14.hasPointerCapture(id))canvas14.releasePointerCapture(id)
}
addEventListener('resize',clearMapInput15);
function reset14(){
 clearMapInput15();dragged14=false;view14(0,0,1)
}
$('zoomIn14').onclick=()=>magnify14(true);
$('zoomOut14').onclick=()=>magnify14(false);
$('zoomHome14').onclick=reset14;
$('pan14').onclick=()=>{const v=lens14;v.pan=!v.pan;view14(v.x,v.z,v.k)};
function point14(q){
 if(Math.abs(q.x)>400||Math.abs(q.z)>380)return;
 const p={...world14(q),area:'Mein Ziel'};
 if(lens14.pan){lens14.pan=false;view14(p.x,p.z,lens14.k);return}
 const n=lens14.k===1&&places13.find(v=>dist(p,v)<16);
 if(!n&&(!valid(p.x,p.z,.12)||logAt(p.x,p.z))){
  choose13(null);label('mapInfo13','Dieser Punkt liegt im Wasser oder ist belegt.');return
 }
 choose13(n||p);recap14()
}
function pivot14(){
 const [a,b]=fingers14.values();
 if(!a)return null;
 return b?{x:(a.x+b.x)/2,z:(a.z+b.z)/2,d:Math.max(1,dist(a,b))}:{x:a.x,z:a.z,d:1}
}
function grip14(){
 const p=pivot14();
 screen14=p&&{p,at:world14(p),zoom:lens14.k}
}
canvas14.onpointerdown=e=>{
 if(e.button!==0||fingers14.size>=2)return;
 if(!fingers14.size)dragged14=false;else dragged14=true;
 try{canvas14.setPointerCapture(e.pointerId)}catch{return}
 fingers14.set(e.pointerId,meter14(e));grip14()
};
canvas14.onpointermove=e=>{
 if(!fingers14.has(e.pointerId)||!screen14)return;
 fingers14.set(e.pointerId,meter14(e));
 const p=pivot14(),{p:o,at,zoom}=screen14;
 if(!dragged14&&dist(p,o)*canvas14.clientWidth/800<6)return;
 if(zoom===1&&fingers14.size===1){dragged14=true;return}
 dragged14=true;
 const k=clamp(zoom*p.d/o.d,1,8);
 view14(at.x-p.x/k,at.z-p.z/k,k)
};
canvas14.onpointerup=canvas14.onpointercancel=canvas14.onlostpointercapture=e=>{
 if(!fingers14.delete(e.pointerId))return;
 if(e.type!=='pointerup')dragged14=true;
 grip14()
};
canvas14.onclick=e=>{if(!dragged14||!e.detail)point14(meter14(e));dragged14=false};
canvas14.onwheel=e=>{
 if(e.ctrlKey||e.metaKey)return;
 e.preventDefault();e.stopPropagation();
 const q=meter14(e),p=world14(q),k=clamp(lens14.k*Math.exp(-e.deltaY*(e.deltaMode ? .045 : .002)),1,8);
 view14(p.x-q.x/k,p.z-q.z/k,k)
};
function mapKey14(e){
 if(!dlg.classList.contains('mapOpen')||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return false;
 const k=e.key,v=lens14;
 if(k==='+'||k==='='||k==='-')magnify14(k!=='-');
 else if(k==='0')reset14();
 else if(e.target===canvas14&&['Enter',' '].includes(k)){if(!e.repeat)point14({x:0,z:0})}
 else if(e.target===canvas14&&k.startsWith('Arrow')){
  const step=e.shiftKey?1:60/v.k;
  view14(v.x+step*((k==='ArrowRight')-(k==='ArrowLeft')),v.z+step*((k==='ArrowDown')-(k==='ArrowUp')),Math.max(2,v.k))
 }else return false;
 e.preventDefault();return true
}
canvas14.onfocus=canvas14.onblur=()=>paint13();
// The crosshair shows while keys or a gamepad aim with the centre of the map.
const aimed14=()=>canvas14.matches(':focus-visible')||document.activeElement===canvas14&&dlg.classList.contains('pad21');
function legend14(g){
 const v=lens14;
 if(v.k===1){if(aimed14()){g.save();g.strokeStyle='#173732';g.lineWidth=5;g.beginPath();g.arc(500,475,14,0,TAU);g.stroke();g.restore()}return}
 const m=v.k>=5?10:v.k>=2.5?20:50,w=m*v.k*1.25;
 g.save();g.fillStyle='#113c35ee';g.beginPath();g.roundRect(17,870,w+46,64,13);g.fill();
 g.fillStyle='#fff9dc';g.font='bold 25px system-ui';g.textAlign='center';g.fillText(m+' m',40+w/2,902);
 g.fillRect(40,916,w,4);g.fillRect(40,910,4,10);g.fillRect(36+w,910,4,10);
 if(aimed14()){
  g.strokeStyle='#18332b';g.beginPath();g.arc(500,475,15,0,TAU);g.lineWidth=7;g.stroke();g.strokeStyle='#fff';g.lineWidth=3;g.stroke()
 }
 g.restore()
}
function detail14(g,line){
 for(const b of solids){
  const x=b.x-b.w/2,z=b.z-b.d/2;
  g.fillStyle='#784c41';g.fillRect(x,z,b.w,b.d);
  g.fillStyle='#cd8456';g.fillRect(x,z,b.w,b.d*.48);
  line([[x,z+b.d*.48],[x+b.w,z+b.d*.48]],'#e1b185',.33)
 }
 for(const t of r94bTrees.concat(apTrees,apWood)){
  g.beginPath();g.arc(t.x,t.z,2.6,0,TAU);g.fillStyle='#245338';g.fill();
  g.beginPath();g.arc(t.x-.43,t.z-.43,2.14,0,TAU);g.fillStyle='#649056';g.fill();
  g.beginPath();g.arc(t.x-.8,t.z-.8,1.3,0,TAU);g.fillStyle='#85ab61';g.fill()
 }
 for(const t of apLogs)line([[t.x-1.87,t.z],[t.x+1.87,t.z]],'#855536',1.15);
 for(const b of spans13){
  for(let x=b.a;x<b.b;x++)line([[x,b.z-2.6],[x,b.z+2.6]],'#d7ae64',.13);
  for(const dir of [-1,1]){
   const z=b.z+dir*2.7;
   line([[b.a,z],[b.b,z]],'#544438',.45)
  }
 }
 const k=lens14.k;
 g.fillStyle='#183631';g.font='bold '+24/k+'px system-ui';g.textAlign='center';g.lineJoin='round';
 for(const p of places13){
  const y=p.z-25/k;
  g.lineWidth=5/k;g.strokeStyle='#fff4cb';g.strokeText(p.area,p.x,y);g.fillText(p.area,p.x,y)
 }
}
function recap14(){
 const body=canvas14.closest('.mapBody'),list=document.querySelector('.mapList');
 list.scrollTop=0;body.scrollTop=0;
 $('mark13').scrollIntoView({block:'nearest'})
}
