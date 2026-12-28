// Practice uses the gameplay radial mapping, before camera acceleration.
// A pass needs two distinct concurrent touch contacts and two normal releases.
const training17=$('practice17'),levels17=[0,0];
let phase17='idle';
function status17(step){
 if(phase17===step)return;
 phase17=step;
 const out=$('status17');out.dataset.step=step;
 out.textContent=({idle:'Bereit für zwei Finger',move:'Beide auf mindestens 50 % ziehen',release:'Jetzt beide loslassen',ok:'Beide erkannt und losgelassen',abort:'Unterbrochen · bitte neu beginnen'})[step]
}
function practicePad17(i,id,readout,base){
 return stickDriver($(id),base,(x,y)=>{
  levels17[i]=Math.hypot(x,y);
  label(readout,Math.min(100,Math.floor(100*levels17[i]+1e-8))+' %')
 },true)
}
const testPads17=[practicePad17(0,'left17','walk17',.135),practicePad17(1,'right17','look17',.14)];
function stopTest17(step='idle'){
 for(const pad of testPads17)pad.reset();
 status17(step)
}
function inspect17(e){
 if(e.type==='pointercancel'||e.type==='lostpointercapture'){stopTest17('abort');return}
 if(e.type==='pointerdown'&&phase17==='release'){stopTest17('abort');return}
 if(e.type==='pointerup'){
  if(phase17!=='release')stopTest17('abort');
  else if(testPads17.every(p=>!p.active))status17('ok');
  return
 }
 if(phase17!=='release')status17(levels17.every(v=>v>=.5-1e-10)?'release':'move')
}
training17.ontoggle=()=>{if(!training17.open)stopTest17();
 else if(dlg.open&&!$('sheet1').hidden&&innerHeight<=440)training17.querySelector('.pads17').scrollIntoView({block:'center'})};
$('dead17').onchange=()=>releaseSticks();
