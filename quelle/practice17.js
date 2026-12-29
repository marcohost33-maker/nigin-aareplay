// Practice uses the gameplay radial mapping, before camera acceleration.
// A pass needs two distinct concurrent touch contacts and two normal releases.
const training17=$('practice17'),levels17=[0,0];
let phase17='idle',thirdId30=null,three30=false;
const third30=$('third30');
function drop30(){
 const id=thirdId30;thirdId30=null;
 third30.classList.remove('contact');
 if(id!==null&&third30.hasPointerCapture(id))third30.releasePointerCapture(id)
}
function done30(){
 if(thirdId30===null&&testPads17.every(p=>!p.active)){
  status17(three30?'three':'ok');three30=false
 }
}
third30.onpointerdown=e=>{
 if(e.pointerType!=='touch'||e.button!==0||!dlg.open||!training17.open||$('sheet1').hidden||lost)return;
 e.preventDefault();
 if(three30||thirdId30!==null||phase17!=='release'||!testPads17.every(p=>p.active&&!p.owns(e.pointerId))||!levels17.every(v=>v>=.5-1e-10))return;
 try{third30.setPointerCapture(e.pointerId)}catch{stopTest17('abort');return}
 thirdId30=e.pointerId;three30=true;third30.classList.add('contact');status17('held')
};
third30.onpointerup=third30.onpointercancel=third30.onlostpointercapture=e=>{
 if(e.pointerId!==thirdId30)return;
 if(e.type!=='pointerup'){stopTest17('abort');return}
 drop30();done30()
};
function status17(step){
 if(phase17===step)return;
 phase17=step;
 const out=$('status17');out.dataset.step=step;
 third30.classList.toggle('armed',step==='release');
 third30.classList.toggle('confirmed',step==='three');
 out.textContent=({idle:'Bereit für zwei Finger',move:'Beide auf mindestens 50 % ziehen',release:'Loslassen oder die 3 berühren',held:'Drei Kontakte · jetzt loslassen',three:'Drei Finger erkannt und losgelassen',ok:'Beide erkannt und losgelassen',abort:'Unterbrochen · bitte neu beginnen'})[step]
}
function practicePad17(i,id,readout,base){
 return stickDriver($(id),base,(x,y)=>{
  levels17[i]=Math.hypot(x,y);
  label(readout,Math.min(100,Math.floor(100*levels17[i]+1e-8))+' %')
 },true)
}
const testPads17=[practicePad17(0,'left17','walk17',.135),practicePad17(1,'right17','look17',.14)];
function stopTest17(step='idle'){
 drop30();three30=false;
 for(const pad of testPads17)pad.reset();
 status17(step)
}
function inspect17(e){
 if(e.type==='pointercancel'||e.type==='lostpointercapture'){stopTest17('abort');return}
 if(e.type==='pointerdown'&&(phase17==='release'||phase17==='held')){stopTest17('abort');return}
 if(e.type==='pointerup'){
  if(phase17!=='release'&&phase17!=='held')stopTest17('abort');
  else done30();
  return
 }
 if(phase17!=='release'&&phase17!=='held')status17(levels17.every(v=>v>=.5-1e-10)?'release':'move')
}
training17.ontoggle=()=>{if(!training17.open)stopTest17();
 else if(dlg.open&&!$('sheet1').hidden&&innerHeight<=440)training17.querySelector('.pads17').scrollIntoView({block:'center'})};
$('dead17').onchange=()=>releaseSticks();
