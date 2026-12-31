// Aareplay. Catlands R23.2u mesh, bind frames and linear skinning.
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>{let d=Math.hypot(...a)||1;return a.map(v=>v/d)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],boneBind=i=>skinBind[i],digitWeights=m=>m;
/*RIG*/
/*RECORD*/
const cat={};for(let [k,T] of [['v',Float32Array],['n',Float32Array],['c',Float32Array],['j',Uint8Array],['w',Float32Array],['f',Uint16Array]])cat[k]=skinDecode(skinAsset.high[k],T);
/*SCHWANZ23*/
soleWeights32(cat);
cat.out=new Float32Array(cat.v.length);cat.normal=new Float32Array(cat.v.length);
const catBase=Math.ceil(cat.v.length/9)*3,catOut=new Float32Array(catBase*9);let sc=1.63;
/*INDEXED*/
/*BEIN31*/
function drawCat(p,raise=null,gpu=false,swingPass=0,reuse37=0){
 const m=clamp(p.speed/2,0,1),wave=Math.sin(p.phase*2),down=lowOf21(p)+(p.rest?.046:0),bias=(p.air?0:wave*.009*m)-down,
 tilt=p.climbing?-.33:p.air?-.14:.06*Math.sin(p.time*1.7);
 // Lean the whole trunk about its middle. The legs below keep their planted paws.
 const lean=p.climbing?0:p.pitch||0,ls=Math.sin(lean),lc=Math.cos(lean),mid=.43+bias;
 // Across the slope the same trunk rolls about its long axis, positive = right side up.
 const roll=p.climbing?0:p.roll||0,rs=Math.sin(roll),rc=Math.cos(roll),bent=(y,z,x=0)=>{const h=(y-mid)*lc-z*ls;return [x*rc-h*rs,mid+x*rs+h*rc,(y-mid)*ls+z*lc]};
 const trunk=(y,z)=>{const o=bent(y,z);return lean||roll?skinFrame(o,[o[0]-lc*rs,o[1]+lc*rc,o[2]+ls]):skinFrame(o)},dash=p.dash||0,arch=p.air||p.climbing?0:.035*dash*Math.cos(p.phase-.46*TAU),skull=bent(.62+bias-.05*dash,-.53-.04*dash);
 let fr=[trunk(.43+bias,-.22),trunk(.46+bias+arch+.004*Math.sin(p.time*4),0),trunk(.43+bias,.24),skinFrame(skull,[skull[0]-.5*rs,skull[1]+1,skull[2]+tilt+.5*ls])];
 for(let i=0;i<4;i++){
  let side=i%2?1:-1,f=i<2?-1:1,t=pawPhase(p,i),duty=p.duty??.56,paw=p.paws?.[i],stance=paw?paw.stance:t<duty,r=paw?paw.u:stance?t/duty:(t-duty)/(1-duty);
  let hip=bent(.4+bias,.30*f,side*.145),stride=.166*m*(stance?2*r-1:Math.cos(Math.PI*r)),z=.3*f+(p.air&&!p.climbing?f*.087:stride);
  let px=paw?.x??side*.16;if(paw)z=paw.z;
  if(p.trailSupport&&!stance&&paw&&(paw.lagX38||paw.lagZ38)){
   const c=Math.cos(p.h),s=Math.sin(p.h);
   px+=(paw.lagX38*c+paw.lagZ38*s)/sc;
   z+=(paw.lagZ38*c-paw.lagX38*s)/sc
  }
  // A step begun at speed keeps its arc when the animal stops, otherwise the paw drops and slides home.
  const swing=Math.max(p.speed<.05&&paw?.lift===1?paw.pace||0:m,paw?.lift===.55?.55:0);
  let lift=p.air&&!p.climbing?.092*(paw?.air??1):stance?0:(.095-.044*(p.trailSupport?p.bend||0:0))*swing*Math.sin(PI*r);
  const up=.3*f*-ls+side*.145*rs,ground=clamp(p.groundOffset(px*sc,z*sc)/sc-up,-GAIT18.tilt,GAIT18.climb)+up;
  const flat=pawNormal21(p,paw);
  let y=.05*Math.hypot(...flat)+lift+(raise&&!p.air?raise[i]/sc:0)+(p.air?0:ground);
  // Landing on a slope: the uphill paws meet the ground before the body does.
  if(p.air&&!p.climbing)y=Math.max(y,.05+clamp(p.groundOffset(px*sc,z*sc)/sc,0,GAIT18.climb))+(raise?raise[i]/sc:0);
  const [foot,knee]=leg31(hip,px,y,z,f);
  fr.push(skinDirectedFrame(hip,knee,4+3*i),skinDirectedFrame(knee,foot,5+3*i),soleFrame32(foot,flat,paw?.twist32))
 }
 let tail=bent(.48+bias,.4);
 for(let i=0;i<6;i++){
  let phi=.49-.065*i+.18*Math.cos(p.time*2-i*.6),ang=Math.sin(p.time*2.65-i*.32)*(.21+i*.052);
  let next=[tail[0]+.145*Math.sin(ang)*Math.cos(phi),tail[1]+.145*Math.sin(phi),tail[2]+.145*Math.cos(ang)*Math.cos(phi)];
  fr.push(skinDirectedFrame(tail,next,16+i));tail=next
 }
 const mats=skinMatrices(fr);
 let cs=Math.cos(p.heading),sn=Math.sin(p.heading),o=0,v=cat.out,n=cat.normal,co=cat.c,cp=Math.cos(1.18*(p.up||0)),sp=Math.sin(1.18*(p.up||0));
 const lift=supportCat(p,!!raise,mats,cs,sn,cp,sp,reuse37);
 if(lift)return drawCat(p,lift,gpu,0,same37(null,lift));
 // Keep support targets and root shift intact. Rebuild only when a swinging
 // sole actually penetrates. Never use this for a jump, ladder, log or perch.
 // One extra solve only if a planted foot still misses the surface at a step.
 const edge35=swingPass===2&&contactReport.refit&&contactReport.mins.some((v,i)=>contactReport.stance[i]&&v>.015);
 if(p.trailSupport&&(swingPass<2||edge35)&&(p.speed>=.05||contactReport.refit||contactReport.stance.includes(false))){
  let adjust=null,top=0;
  const {mins,raw,stance,refit}=contactReport;
  if(raise&&refit)for(let i=0;i<4;i++)if(stance[i])top=Math.max(top,mins[i]);
  for(let i=0;i<4;i++){
   if(stance[i]){
    // Lift only the lower supports before recomputing the common body shift.
    // The body sinks .028 at most: raising a paw beyond that would only hang it in the air as well.
    const more=Math.min(Math.min(top,.022)-mins[i]-.001,.029-raw[i]);
    if(top>.006&&mins[i]<top-.002&&more>0&&raise[i]<.2){adjust??=raise.slice();adjust[i]=Math.min(.2,raise[i]+more)}
   }else{
    // Use the swept free-paw interval up to the next plant.
    const room=swing36(p,i);
    if(mins[i]<room){
     adjust??=raise?raise.slice():[0,0,0,0];
     adjust[i]=clamp(adjust[i]+room+.00035-mins[i],0,.2)
    }
   }
  }
  if(adjust)return drawCat(p,adjust,gpu,swingPass+1,same37(raise,adjust))
 }
 contactReport.swingPass=swingPass;
 // Correct only real intersections in flight. No change to the trajectory,
 // to perch/log poses, or to the common body translation. One bounded retry.
 if(p.air&&!p.climbing&&!p.perch&&!p.trunk&&!logAt(p.x,p.z)&&!raise&&
    contactReport.raw.some(y=>y<-.0001)){
  // Leave room above the upper edge while descending. The allowance
  // falls continuously to zero as the body reaches the lower plane.
  const room34=p.vy<0?clamp((p.y-deep23(p.x,p.z))*.2,0,.018):0;
  return drawCat(p,contactReport.raw.map(y=>y<-.0001?Math.min(.4,.22*sc,.00035+room34-y):0),gpu,swingPass+1)
 }
 // Copy the final local joint centres only for an explicitly instrumented run.
 if(window.__AP_TEST__)contactReport.joints31=fr.slice(4,16).map(f=>f.origin.slice());
 if(gpu)return {mats,cs,sn,cp,sp,shift:contactReport.shift};
 skinApply(cat,fr,mats);
 const shift=contactReport.shift;
 for(let a=0;a<cat.v.length/3;a++){
  let k=a*3,x=v[k]*sc,y=(v[k+1]-.43)*sc,z=v[k+2]*sc,lz=y*sp+z*cp,nz=n[k+1]*sp+n[k+2]*cp;
  catOut[o++]=p.x+x*cs-lz*sn;catOut[o++]=Math.fround(p.y+.43*sc+y*cp-z*sp)+shift;catOut[o++]=p.z+x*sn+lz*cs;
  catOut[o++]=n[k]*cs-nz*sn;catOut[o++]=n[k+1]*cp-n[k+2]*sp;catOut[o++]=n[k]*sn+nz*cs;
  catOut[o++]=co[k];catOut[o++]=co[k+1];catOut[o++]=co[k+2]
 }
 return catOut
}
const hud=$('apHud'),dlg=$('apDialog'),keys=new Set(),pi=Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/*TEMPO22*/
/*STRIDE*/
/*WORLD13*/
/*BODEN23*/
const jobs=apTrees.flatMap((t,i)=>[{x:apRoad(t.z+9),z:t.z+9,cat:false,area:xaStops[i].name},{x:t.x,z:t.z+2.61,cat:true,area:xaStops[i].name,t}]);
const fresh=(x,z)=>({x,z,y:floorAt(x,z),h:.11,vy:0,speed:0,phase:0,vx:0,vz:0,air:false,rest:false,sneak:false,climbing:false,perch:null,mx:0,mz:0,top:null,trunk:null,coy:0,up:0});
let automatic=false,hero=fresh(apRoad(144),144),isCat=false,stage=0,clock=0,yaw=.48,pitch=.215,zoom=6.15,sense=0,msg=0,jump=0,climb=null,look=null,sx=0,sy=0,cx=0,cy=0,cameraSpeed=1,invertY=false,forcedTouch=false,enabled=true,sound=null,quiet=0,photo=false,resetPending=false;
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z),tip=(s,t=2.4)=>{$('apNote').textContent=s;$('apNote').hidden=false;msg=clock+Math.max(t,.8+s.length/15)};
const touch=on=>{hud.classList.toggle('touch',on);$('apTouch').textContent=on?'Touch an':'Touch aus';$('apTouch').setAttribute('aria-pressed',on)}; // names stay fixed, aria-pressed carries the state
function pose(p){
 level23=p.y;
 let cs=Math.cos(p.h),sn=Math.sin(p.h);
 let base=logAt(p.x,p.z);let surface=(x,z)=>base||p.perch?p.y:sole23(x,z),off=(x,z)=>clamp(surface(p.x+x*cs-z*sn,p.z+x*sn+z*cs)-p.y,-.6,.6);
 return {...p,heading:p.h,time:check20?check20.turn:clock,localVX:p.vx*cs+p.vz*sn,localVZ:-p.vx*sn+p.vz*cs,motion:true,sneak:p.sneak||p.rest||(!check20&&held23s>0),surface,groundOffset:p.perch||p.climbing?()=>0:off,trailSupport:!p.air&&!p.perch&&!base&&!p.trunk};
}
/*JOURNEY*/
let hudState='';
function label(id,value){const e=$(id);if(e.textContent!==value)e.textContent=value}
function refresh(){
 const j=target(),d=j?dist(j,hero):0;
 if(!taught23.fly&&clock>1&&reach23()){taught23.fly=true;tip('Ein Schmetterling! «Haschen» springt nach ihm.',2.6)}
 const move=move25(),skill=hero.perch||hero.trunk||hero.top?.kind==='ast'?'Abstieg':move?quickLabel25():isCat?'Klettern':'Spur',leap=reach23()?'Haschen':'Sprung';
 const state=[isCat,skill,leap,following,hero.sneak,hero.rest,!!j,!!walk22&&(walk22.run?2:1),sprint22].join();
 if(state!==hudState){
  hudState=state;hud.classList.toggle('cat',isCat);$('apGuide').classList.toggle('on',following);
  label('scanLabel',j?'Spüren':'Blick');label('apGText',following?'Stopp':j?'Folgen':'Karte');label('apMode',hero.rest?'Ruhe':hero.sneak?'Leise':following?'Geführt':walk22?sprint22||walk22.run?'Läuft · Sprint':'Läuft':sprint22?'Sprint':j?'Aareplay':'Freilauf');
  $('apWho').setAttribute('aria-label','Aareplay · '+(isCat?'Digi Cat':'Nigin')+' · Figur wechseln');

 $('sneakKey').setAttribute('aria-pressed',String(hero.sneak));
 $('apName').textContent=isCat?'Digi Cat':'Nigin';$('apFace').setAttribute('fill',isCat?'#ebc492':'#ff9e50');
 $('apVoice').textContent=isCat?'Miau':'Ruf';$('apAct').textContent=skill;$('ability').classList.toggle('schnell25',move);$('ability').classList.toggle('wartet25',move&&!ready25());$('jumpLabel').textContent=leap;
 }
 const toward=following&&trail.length?trail[0]:j;
 bearing(toward?wrap(Math.atan2(toward.x-hero.x,hero.z-toward.z)-yaw):-yaw);
 let area=j?j.area.toUpperCase()+(waypoint?'  ·  ZUSATZWEG':quest13?'  ·  '+stage+' / 6':''):'ALLE 6 ZEICHEN';
 let goal='Am Wehr angekommen';
 if(!j){area=region13(hero).toUpperCase();goal='Flusskarte'}
 if(j){
  let delta=wrap(Math.atan2(j.x-hero.x,hero.z-j.z)-yaw),arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(delta*4/pi)+8)%8];
  goal=climb?(climb.down?'Abstieg …':'Auf den Hochsitz …'):hero.perch?hint18('e')+' · Absteigen':d>2.25?(innerHeight<=490&&innerWidth<=740?arrow+' ':'')+(j.cat?'Hochsitz':'Fährte')+' · '+Math.ceil(d)+' m':j.cat!==isCat?'⇄  Zu '+(j.cat?'Digi Cat':'Nigin'):isCat?hint18('e')+' · Hochklettern':hint18('e')+' · Spur aufnehmen';
 }
 if(pin13&&!waypoint&&!climb&&!hero.perch){area=region13(hero).toUpperCase();const remaining=following&&trail.length?trail.reduce((sum,v,i)=>sum+dist(v,i?trail[i-1]:hero),0):d;goal=pin13.area+' · '+Math.ceil(remaining)+' m'}
 if(waypoint&&!climb&&!hero.perch)goal=hero.air?'Im Sprung':ready()?'Jetzt springen':'Absprung · '+Math.ceil(d)+' m';
 if($('apArea').textContent!==area||!!$('apDots').children.length!==!!(quest13&&!waypoint)){$('apArea').textContent=area;$('apDots').replaceChildren(...(quest13&&!waypoint?jobs:[]).map((_,i)=>{let el=document.createElement('i');el.className=i<stage?'yes':i===stage?'now':'';return el}))}

 if(!j&&(climb||hero.perch))goal=climb?(climb.down?'Abstieg …':'Aufstieg …'):hint18('e')+' · Absteigen';
 if(hud.classList.contains('touch')&&goal.startsWith(hint18('e')+' · '))goal=hero.perch?'Absteigen':isCat?'Hochklettern':'Spur aufnehmen';
 label('apGoal',goal);
 let hidden=clock>msg||!msg;if($('apNote').hidden!==hidden)$('apNote').hidden=hidden;
}
function audioStart(){
 if(!enabled)return;
 try{if(!sound||sound.state==='closed')sound=new (window.AudioContext||window.webkitAudioContext)();if(sound.state==='suspended'||sound.state==='interrupted')sound.resume().catch(()=>{})}catch{}
}
function voice(){
 if(clock<quiet)return;quiet=clock+.5;call23=1;tip(isCat?'Digi Cat · Miau!':'Nigin · Japp-japp!',1.35);audioStart();
 if(!enabled||!sound||sound.state==='closed')return;
 let start=sound.currentTime+.02;
 for(let b=0;b<(isCat?1:2);b++){
  let t=start+b*.205,d=isCat?.59:.15;
  for(let h=1;h<=4;h++){
   let a=sound.createOscillator(),g=sound.createGain();a.type=h===1?'triangle':'sine';
   let f=a.frequency;f.setValueAtTime((isCat?460:280)*h,t);f.exponentialRampToValueAtTime((isCat?750:605-b*75)*h,t+d*.28);f.exponentialRampToValueAtTime((isCat?388:158)*h,t+d);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.086/h,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   a.connect(g).connect(sound.destination);a.start(t);a.stop(t+d+.01)
  }
 }
}
function award(){
 clearDetour();pin13=null;quest13=true;stage++;stopGuide();sense=clock+9;guide();refresh();
 if(stage===6){menu(true);return}
 tip(stage%2?'Fährte entdeckt! Folge den Pfoten zum Baum.':'Zeichen gefunden! '+press24('e','Abstieg')+' führt hinunter.',3)
}
function special(){
 if(hero.trunk){if(!hero.trunk.over)hero.trunk.auto=-1;return}
 if(move25()&&special25())return;
 if(hero.air||climb)return;
 if(hero.top?.kind==='ast'&&descend23())return;
 if(hero.perch){let j=hero.perch;hero.perch=null;climb={t:j,start:clock,x:j.x,z:j.z+2.68,down:true,up:0};hero.air=hero.climbing=true;return}
 if(waypoint){tip(ready()?'Jetzt springen.':'Mit '+press24('g','Folgen')+' zum Absprung.');return}
 const j=jobs[stage];
 if(!isCat&&!quest13){sense=clock+8;guide();tip(pin13?'Nigin folgt deiner Markierung.':'Spürsinn · Die Uferzeichen findest du auf der Karte.');return}
 if(!isCat){
  if(!j||j.cat||dist(hero,j)>2.25){sense=clock+9;tip(!j?'Alle Spuren gelesen.':j.cat&&dist(hero,j)<=2.25?'Auf die Leiter kommt nur Digi Cat. Mit ⇄ wechseln.':'Nigin schnuppert · folge den Pfoten.');return}
  award();return
 }
 let t=apTrees.find(t=>Math.hypot(t.x-hero.x,t.z+2.61-hero.z)<=2.25);
 if(!t){const w=tree23(hero.x,hero.z,1.7,hero.h);if(w&&!hero.top){grab23(w,1);return}}
 if(!t){tip(j&&!j.cat&&dist(hero,j)<=2.25?'Nigin liest diese Spur. Mit ⇄ wechseln.':'Kein Baum in der Nähe. Geh zu einem Stamm und klettere hoch.');return}
 climb={t,start:clock,x:hero.x,z:hero.z,up:0};hero.climbing=hero.air=true;hero.rest=false;jump=0
}
function act(k,fromPad=false){
 if(dlg.open||lost)return;
 if([' ','e','x','r','c','q'].includes(k))stopGuide();
 if(k==='m'){openMap13();return}
 if(k==='g'){toggleGuide(fromPad);if(dlg.open)return}
 else if(k==='x'){
  if(hero.air||hero.perch||climb||hero.trunk||hero.top?.kind==='ast'){tip('Zum Wechseln zuerst auf den Boden.');return}
  isCat=!isCat;hero.paws=null;hook25=null;boost25=quick25=0;hero.bend=hero.cut=0;hero.duty=hero.runMix=hero.walkMix=undefined;hero.rest=false;tip(isCat?'Digi Cat · klettert auf Bäume':'Nigin · liest Spuren, rennt mit Anlauf auf Bäume',1.65)
 }else if(k==='b')toggleWalk22(fromPad);
 else if(k==='shift'){if(latch22){sprint22=!sprint22;padSprint28=fromPad&&sprint22;if(sprint22)hero.sneak=false;tip(sprint22?'Sprint ein':'Sprint aus')}}
 else if(k==='e')special();
 else if(k===' '&&!climb){jump=me25().early;padJump28=fromPad;held23=null}
 else if(k==='q'){if(!target()){yaw=hero.h;tip('Blick in Laufrichtung. Auf der Karte ein Ziel wählen.');return}sense=clock+8;guide();let q=trail[0]||target();if(q&&dist(hero,q)>1)yaw=Math.atan2(q.x-hero.x,hero.z-q.z);tip('Die Pfoten zeigen den Weg. Mein Ziel liegt '+(target()?Math.ceil(dist(hero,target()))+' m entfernt.':'hier.'),1.8)}
 else if(k==='f')voice();
 else if(k==='c'){hero.sneak=!hero.sneak;if(hero.sneak)sprint22=false;tip(hero.sneak?'Schleichen':'Normaler Gang')}
 else if(k==='r'){stopWalk22();if(!hero.air){hero.rest=!hero.rest;tip(hero.rest?'Pause im Gras · laufen zum Aufstehen':'Weiter')}}
 else if(k==='t'){yaw=hero.h;pitch=.215}
 else if(k==='h'){yaw=wrap(yaw+pi)}
 else if('1234'.includes(k)&&k.length===1)zoom=[4.4,6.15,8.5,11][Number(k)-1];
 else if(k==='v')full();
 else if(k==='escape'||k==='p')menu();
 refresh()
}
function logAt(x,z){return apLogs.find(t=>Math.abs(x-t.x)<=1.87&&Math.abs(z-t.z)<=.53)}
/*TALENTE25*/
/*MOVE23*/
function step(dt){
 if(dlg.open||lost)return;
 if(check20){walk20(dt);return}
 clock+=dt;
 let pad=gamepad();if(dlg.open)return;
 if(pin13&&!waypoint&&dist(hero,pin13)<.86&&!hero.air&&!hero.perch){stopGuide();tip(pin13.area+' erreicht.');pin13=null;trail=[];sense=0}
 if(stepLook32)padLook32(pad);else{
 yaw=wrap(yaw+dt*2.15*(Number(keys.has('arrowright'))-Number(keys.has('arrowleft'))+(pad.rx+cx)*cameraSpeed));
 pitch=clamp(pitch+dt*(Number(keys.has('arrowdown'))-Number(keys.has('arrowup'))+(pad.ry+cy)*cameraSpeed*(invertY?-1:1)),.04,.95);
 }
 let x=Number(keys.has('d'))-Number(keys.has('a'))+sx+pad.x,z=Number(keys.has('w'))-Number(keys.has('s'))-sy-pad.y;
 if(Math.hypot(x,z)>.05)stopGuide();
 const go=drive22of(x,z,!latch22&&(keys.has('shift')||pad.run)||sprint22,Math.hypot(sx,sy),dt);x=go.x;z=go.z;let pace=go.pace,snap=false;
 if(following){
  while(trail.length&&dist(trail[0],hero)<.09)trail.shift();
  if(!trail.length||!target()||dist(target(),hero)<(waypoint ? .12 : .78)){stopGuide();if(ready())align();else tip('Am Zeichen · Spezialaktion wählen.')}
  else{
   let q=trail[0],a=Math.atan2(q.x-hero.x,hero.z-q.z);
   if(!cameraStick.active&&!pad.rx&&!keys.has('arrowright')&&!keys.has('arrowleft'))yaw=wrap(yaw+clamp(wrap(a-yaw),-dt*3,dt*3));
   x=Math.sin(a-yaw);z=Math.cos(a-yaw);pace=JOG23;snap=true;
   if(hero.speed<.02)stuck+=dt;else stuck=0;
   if(stuck>.4){stopGuide();tip('Weg blockiert. Bitte selbst weiterlaufen.')}
  }
 }else if(sense>clock&&clock>=nextCheck)guide();
 if(held23s>0){x=z=pace=0;jump=0;prey23=null}
 let len=Math.hypot(x,z);
 // Asking for a sprint ends the sneaking.
 rim23=hero.sneak&&len>.05&&pace>JOG23+1?rim23+dt:0;if(rim23>.1){hero.sneak=false;tip('Sprint')}
 if(len<=.05)pace=0;else if(hero.sneak)pace=Math.min(1.52,pace);
 const ux=len>.05?(x*Math.cos(yaw)+z*Math.sin(yaw))/len:0,uz=len>.05?(x*Math.sin(yaw)-z*Math.cos(yaw))/len:0;
 if(hero.trunk)trunkStep23(x,z,pace>JOG23+1,dt);
 else if(climb){
  let {t,start,x:X,z:Z}=climb,progress=clamp((clock-start)/1.9,0,1),tau=climb.down?1-progress:progress,u=clamp(tau*4,0,1),w=clamp((tau-.24)/.58,0,1),end=clamp((tau-.82)/.18,0,1);
  hero.x=lerp(X,t.x,u);hero.z=lerp(Z,t.z+2.68,u)-1.54*end;hero.h=wrap(hero.h-clamp(wrap(hero.h),-14*dt,14*dt));climb.up=tau>.2?1:0;
  hero.y=lerp(floorAt(hero.x,hero.z+1.54*end),t.y,w)+.19*Math.sin(pi*end);hero.speed=2.1;hero.phase=(hero.phase+dt*12)%TAU;
  if(progress>=1&&climb.down){climb=null;hero.air=hero.climbing=false;hero.speed=hero.vx=hero.vz=0}
  else if(progress>=1){climb=null;hero.air=hero.climbing=false;hero.perch=t;hero.speed=hero.vx=hero.vz=0;if(quest13&&jobs[stage]?.t===t)award();else tip('Aussichtspunkt · '+press24('e','Abstieg')+' führt hinunter')}
 }else{
  if(!hero.air)hero.coy=me25().coyote;else hero.coy=Math.max(0,hero.coy-dt);
  if(jump>0&&(!hero.air||hero.coy>0)){
   assisted=!!ready()&&len<=.05;const from=hero.perch;hero.perch=null;
   leap23();if(from){hero.launch={z:hero.z,t:0};hero.h=pi;flight=null}
  }else if(jump>0&&hero.air&&!twice25&&has25('doppel')&&!assisted&&hero.vy<4.5&&hero.y-shade23(hero)>.45){
   twice25=true;hero.vy=.92*me25().jump;jump=0;hero.cutAt=0;puff24(hero.x,hero.y,hero.z,6,.1,1.2);whoosh25(.5);prey23=reach23()||prey23
  }
  jump=Math.max(0,jump-dt);
  if(hero.cutAt>0&&(hero.cutAt-=dt)<=0)release23();
  if(assisted&&len>.05)assisted=false;
  if(assisted){hero.mx=0;hero.mz=-JOG23;move(hero,0,-JOG23*dt,dt);if(!hero.air){assisted=false;hero.mz=0}}
  else if(!hero.perch){
   want25=len>.05?Math.atan2(ux,-uz):null;
   if(hookStep25(dt));else if(snap){hero.mx=ux*pace;hero.mz=uz*pace}else drive23(hero,ux*pace,uz*pace,dt);
   stride23();move(hero,hero.mx*dt,hero.mz*dt,dt)
  }
  if(len>.25&&!hero.speed&&!hero.air&&!hero.perch&&clock>msg)tip(logAt(hero.x+Math.sin(yaw)*.25,hero.z-Math.cos(yaw)*.25)?'Spring über den Stamm oder lauf aussen vorbei.':'Hier geht es seitlich weiter.',1.3)
 }
 rush23+=(clamp((hero.speed-5)/8,0,1)-rush23)*Math.min(1,dt*(hero.speed>5?3.2:5));
 tip24(dt);scoreLeap();beastTick23(dt);hero.gait=isCat?GAIT18:FOX19;planPaws(hero);
 S.p=[hero.x,hero.y,hero.z];S.velocity=[hero.vx,hero.vz];S.heading=yaw;
 r100LifeTick(dt);refresh()
}
/*SICHT18*/
/*NAVIGATION*/
const ringX=Array.from({length:13},(_,i)=>Math.cos(i*TAU/12)),ringZ=Array.from({length:13},(_,i)=>Math.sin(i*TAU/12));
const scratch=new Float32Array(384000);
// Turn the finished fox up along a trunk, about a point in its chest: the paws then face the bark.
function upright24(p,n){
 const a=1.18*p.up,cp=Math.cos(a),sp=Math.sin(a),cs=Math.cos(p.heading),sn=Math.sin(p.heading),mid=p.y+.72*FOX19.sc;
 for(let i=0;i<n;i+=9)for(const [k,X,Y,Z] of [[i,p.x,mid,p.z],[i+3,0,0,0]]){
  const x=scratch[k]-X,y=scratch[k+1]-Y,z=scratch[k+2]-Z,lx=x*cs+z*sn,lz=z*cs-x*sn,v=y*sp+lz*cp;
  scratch[k]=X+lx*cs-v*sn;scratch[k+1]=Y+y*cp-lz*sp;scratch[k+2]=Z+lx*sn+v*cs
 }
}
/*SKIN9*/
function mesh(packed=false,omitCat=false){
 markers=0;
 const fp=pose(hero);
 let actor;
 if(isCat)actor=omitCat?none9:drawCat(fp);
 else{
  // On a trunk the legs run on, there is no jump to pose for.
  if(fp.climbing){fp.air=false;fp.pitch=fp.roll=0;fp.speed=Math.max(3,fp.speed)}
  fp.contacts=foxPaws19(fp);actor=r95FoxRig.mesh(fp,packed)
 }
 scratch.set(actor);let o=actor.length;
 // The fox is built in its first size. Points in size make it bigger, about the spot it stands on.
 if(!isCat&&FOX19.sc!==1)for(let i=0;i<o;i+=9)for(const [k,m] of [[i,fp.x],[i+1,fp.y],[i+2,fp.z]])scratch[k]=m+(scratch[k]-m)*FOX19.sc;
 if(!isCat&&fp.up>0)upright24(fp,o);
 for(let i=4;i<o;i+=9)scratch[i]+=80;
 function v(x,y,z,color){scratch[o++]=x;scratch[o++]=y;scratch[o++]=z;scratch[o++]=0;scratch[o++]=1;scratch[o++]=0;for(let a of color)scratch[o++]=a}
 function disc(x,z,r,s,col,h=.021,angle=0){
  let cs=Math.cos(angle),sn=Math.sin(angle);
  const center=floorAt(x,z)+h;
  let X,Y,Z;
  if(packed){markers++;v(x,center,z,col)}
  for(let i=0;i<=12;i++){
   if(i&&!packed){v(x,center,z,col);v(X,Y,Z,col)}
   const l=ringX[i]*r,k=ringZ[i]*s;
   X=x+l*cs-k*sn;Z=z+k*cs+l*sn;Y=floorAt(X,Z)+h;
   if(i||packed)v(X,Y,Z,col)
  }
 }
 const gold=[1,.78,.16],lite=[1,.96,.55],j=photo||check20?null:target();
 if(j){
  let {x,z}=j,y=floorAt(x,z)+1.4+(S.motionPaused?0:.13*Math.sin(clock*3));
  for(let i=0;i<8;i++){
   let a=i*TAU/8+clock*.75,b=a+TAU/8,side=t=>v(x+.31*Math.cos(t),y,z+.31*Math.sin(t),i%2?gold:lite);
   for(let h of [-.53,.53]){side(a);side(b);v(x,y+h,z,lite)}
  }
  for(let n=0;n<24;n++)disc(x+Math.sin(n*TAU/24)*1.48,z+Math.cos(n*TAU/24)*1.48,.087,.087,n%3?gold:lite,.034);
  if(sense>clock||!j.cat){
   let points=sense>clock?[hero,...trail]:[j,{x:j.x,z:j.z+3.6}];
   let n=0;
   for(let i=1;i<points.length&&n<46;i++){
    let b=points[i],u=points[i-1],a=Math.atan2(b.x-u.x,u.z-b.z);
    if(sense<=clock)a=pi;
    for(let l=.52;l<dist(u,b)&&n<46;l+=.92,n++){
     let ox=n%2?.17:-.17,X=u.x+l*Math.sin(a)+ox*Math.cos(a),Z=u.z-l*Math.cos(a)+ox*Math.sin(a);
     if(!valid(X,Z)||logAt(X,Z))continue;
     let heading=sense>clock?a:0;
     disc(X,Z,.135,.104,gold,.031,heading);for(let k=-1;k<=1;k++)disc(X+.107*k*Math.cos(heading)+.158*Math.sin(heading),Z+.107*k*Math.sin(heading)-.158*Math.cos(heading),.046,.063,lite,.032,heading)
    }
   }
  }
 }
 if(o>scratch.length)throw Error('Aareplay mesh budget');
 meshEnd=o/9;if(!check20)o=beasts23(o);
 return scratch.subarray(0,o)
}
/*HUNDBILD23*/
/*TIERE23*/
let pending=null,revision=0;
/*SAVE8*/
$('apSave').onclick=()=>{
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([markText(stage)],{type:'application/json'}));
 link.href=url;link.download='Aareplay_R1_'+stage+'_von_6.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 $('apStatus').textContent='Export angefordert · '+stage+' von 6. Prüfe den Download.'
};
function forget(){revision++;pending=null;$('apLoad').textContent='Stand laden';$('apStatus').textContent='';$('apFile').value=''}
$('apLoad').onclick=()=>{
 if(pending===null){$('apFile').click();return}
 logsCleared.clear();for(let i=0;i<3;i++)if(pending.bonus&(1<<i))logsCleared.add(i);stage=pending.marks;isCat=pending.animal==='cat';const r=pending;forget();back();if(r.map)useMapping20(r.map);if(r.revision>=3){const f=free23(r.x,r.z);hero=fresh(f.x,f.z);hero.h=yaw=r.yaw;quest13=r.quest;S.p=[hero.x,hero.y,hero.z];refresh()}else quest13=r.marks<6;for(let i=0;i<6;i++)book23[i]=r.falter?.[i]||0;bag23=[];set25(r.talente,r.flucht);refresh();close();tip('Weiter bei '+stage+' von 6 Zeichen.')
};
$('apFile').onchange=async e=>{
 let ticket=++revision;pending=null;$('apLoad').textContent='Stand laden';
 try{
  let n=await decode13(e.target.files[0]);if(ticket!==revision||!dlg.open)return;
  pending=n;$('apLoad').textContent='Übernehmen';$('apStatus').textContent=n.marks+' von 6 Zeichen · '+(n.revision===1?'Uferbuch ohne Bonus.':(n.animal==='fox'?'Nigin':'Digi Cat')+' · '+[1,2,4].filter(i=>i&n.bonus).length+' Sprünge'+(n.map?' · eigene Belegung':'')+(n.falter?' · '+n.falter.reduce((a,b)=>a+b,0)+' Falter':'')+(n.talente?' · '+n.talente.flat().reduce((a,b)=>a+b,0)+' Talentpunkte verteilt':'')+' · Prüfsumme stimmt.')+' Übernehmen ersetzt deinen aktuellen Stand ('+stage+' von 6). Schliessen bricht ab.'
 }catch(err){if(ticket===revision&&dlg.open)$('apStatus').textContent=err.message}
 e.target.value=''
};
dlg.addEventListener('close',()=>{if(!dlg.open)forget()});
let activePad=null,oldButtons=[],padReady=false;
function paused(){
 still40=false;
 if(photo&&dlg.open&&!lost)return false;
 if(dlg.open){
  const pad=padNow21();if(pad)menuPad21(pad);
  return !stale40()
 }
 if(check20){
  const pad=padNow21();if(pad&&pressed21(pad).some(i=>i===1||i===9)){end20('Abgebrochen.');return true}
  return hold20()
 }
 return window.__AP_FREEZE__===true&&S.frame>=1
}
function gamepad(){
 const p=padNow21(),idle={x:0,y:0,rx:0,ry:0,run:false};
 if(!p){oldButtons=[];padReady=false;activePad=null;return idle}
 if(activePad!==p.index+'|'+p.id){activePad=p.index+'|'+p.id;oldButtons=[];padReady=false}
 let buttons=p.buttons.map(b=>b.pressed),axis=i=>{let a=p.axes[i]||0;return Math.sign(a)*Math.max(0,Math.abs(a)-.17)/.83};
 if(!padReady){padReady=!buttons.some(Boolean)&&p.axes.every(a=>Math.abs(a)<=.17);return idle}
 for(const [k,i] of [...padOf20,['p',9]])if(buttons[i]&&!oldButtons[i])act(k,true);
 oldButtons=buttons;if(dlg.open)dlg.classList.add('pad21');
 const walk=swapped21?2:0;return {x:axis(walk),y:axis(walk+1),rx:axis(2-walk),ry:axis(3-walk),run:!!buttons[padOf20.get('shift')]}
}
hud.addEventListener('click',e=>{if(e.target.closest('button')&&!dlg.open)c.focus({preventScroll:true})});
let lookEl=$('apLook');
function zero(){
 long28.streak=0;armedLook32=false;clearMapInput15();
 stopGuide();stopWalk22();oldButtons=[];drive22={x:0,z:0,run:false,pace:0};
 sprint22=padSprint28=false;
 releaseSticks();keys.clear();jump=0;padReady=false;nav21.down=null;nav21.way='';last=null;accumulator=0
}
function menu(win=false){
 if(dlg.open)return;if(check20){end20(lost?'Die Grafik wurde unterbrochen.':'Fenster oder App gewechselt.');return}finish10(false);returnFocus=document.activeElement;zero();resetPending=false;$('apRestart').textContent='Neu beginnen';
 $('apHeading').textContent=win?'Sechs Uferzeichen!':'Uferpause';
 $('apStory').textContent=win?'Vom Kies bis zum Wehr. Nigin hat drei Fährten gelesen, Digi Cat alle drei Hochsitze erklommen. Erkunde weiter oder beginne von vorn.':'Nigin nimmt an der goldenen Fährte mit '+press24('e','Spur')+' die Spur auf. Wechsle mit '+press24('x','⇄')+' zu Digi Cat und klettere mit '+press24('e','Klettern')+' am Baum hoch. '+press24('e','Abstieg')+' bringt dich wieder hinunter. Drei Stationen warten am Fluss.';
 rasterInfo();
 journey();showBook23();showTalents25();selectTab(0);showTimes();dlg.showModal();dlg.scrollTop=0
}
function close(){hideMap13();stopListen18();if(sound&&enabled)audioStart();forgetPhoto();forget();dlg.close();dlg.classList.remove('pad21');zero();(returnFocus?.matches('button')&&returnFocus.isConnected&&!returnFocus.disabled&&returnFocus.offsetWidth?returnFocus:c).focus({preventScroll:true})}
function back(){
 pin13=null;quest13=false;
 clearDetour();
 flight=null;hook25=null;boost25=quick25=surge25=held23s=0;twice25=false;
 cover23=prey23=null;hearts23.length=0;resetDogs26();
 const z=station15(stage).z;
 hero=fresh(apRoad(z),z);trail=[];nextCheck=0;sense=clock+6;msg=0;climb=null;yaw=.09;pitch=.215;zero();refresh()
}
function fsUI(){
 let on=Boolean(document.fullscreenElement),label=on?'Vollbild verlassen':'Vollbild';
 $('apFull').title=label;$('apFull').setAttribute('aria-pressed',on);$('apFS').title=label;$('apFS').setAttribute('aria-pressed',on);resize()
}
let screenAction='',exitAfterEntry=false;
async function full(){
 if(screenAction){
  if(screenAction==='enter')exitAfterEntry=!exitAfterEntry;
  return
 }
 screenAction=document.fullscreenElement?'exit':'enter';
 const busy=on=>{for(const b of [$('apFull'),$('apFS')])b.setAttribute('aria-busy',String(on))};
 let timeout;
 const bounded=p=>Promise.race([p,new Promise((_,reject)=>{clearTimeout(timeout);timeout=setTimeout(()=>reject(Error('fullscreen timeout')),2500)})]);
 busy(true);
 try{
  if(screenAction==='exit')await bounded(document.exitFullscreen());
  else{
   await bounded(document.documentElement.requestFullscreen());
   if(exitAfterEntry&&document.fullscreenElement){
    screenAction='exit';await bounded(document.exitFullscreen())
   }
  }
 }catch{
  if(dlg.open)$('apPerf').textContent='Vollbild im Browser nicht verfügbar.';
  else tip('Vollbild im Browser nicht verfügbar.')
 }finally{clearTimeout(timeout);screenAction='';exitAfterEntry=false;busy(false);fsUI()}
}
document.addEventListener('fullscreenchange',fsUI);
$('apFull').onclick=$('apFS').onclick=full;
// No dead button where the browser offers no fullscreen, as on many phones.
$('apFull').hidden=$('apFS').hidden=!document.fullscreenEnabled;
$('apWho').onclick=()=>act('x');$('apMenu').onclick=()=>menu();$('apClose').onclick=$('apGo').onclick=close;
dlg.oncancel=e=>{e.preventDefault();if(!stopListen18())close()};
$('apRestart').onclick=()=>{if(!resetPending){resetPending=true;$('apRestart').textContent='Wirklich neu starten?';return}logsCleared.clear();stage=0;isCat=false;book23.fill(0);bag23=[];set25();back();close()};
$('apBack').onclick=()=>{back();close()};
$('apRes').onchange=e=>{automatic=e.target.value==="auto";S.quality=automatic?top22():Number(e.target.value);pace22=pacer22();resize();resetTimes();rasterInfo()};
$('apSun').onchange=e=>S.day=e.target.selectedIndex;
$('apAudio').onclick=e=>{enabled=!enabled;e.currentTarget.setAttribute('aria-pressed',enabled);e.currentTarget.textContent=enabled?'Ton an':'Ton aus';if(!enabled)sound?.suspend().catch(()=>{});else audioStart()};
const windLabel=()=>{const b=$('apMotion');b.textContent=S.motionPaused?'Wind aus':'Wind an';b.setAttribute('aria-pressed',!S.motionPaused)};windLabel();
$('apMotion').onclick=()=>{S.motionPaused=!S.motionPaused;windLabel()};
$('apTouch').onclick=()=>{releaseSticks();forcedTouch=true;touch(!hud.classList.contains('touch'))};
/*TASTEN18*/
/*LAUF22*/
/*PAD21*/
for(let [k,label] of [['b','Weiterlaufen'],['x','Wechsel'],['c','Schleichen'],['r','Ruhen'],['t','Zentrieren'],['h','Gegenblick'],['q','Spüren'],['1','Nah'],['2','Normal'],['3','Weit'],['4','Panorama']]){
 let b=document.createElement('button'),key=document.createElement('kbd');key.textContent=k.toUpperCase();b.append(key,label);if(keyOf18.has(k))b.dataset.action=k;b.onclick=()=>{close();act(k)};$('apGrid').append(b)
}
window.apKey=e=>{
 const raw=raw18(e);let k=action18(raw);
 // macOS swallows the keyup of letters while Cmd is held: release everything with it.
 if(e.type==='keyup'){if(k===' '&&keys.has(k))release23();keys.delete(k);if(raw==='meta')keys.clear();return}
 dlg.classList.remove('pad21');
 if(check20){if(raw==='escape'){e.preventDefault();if(!e.repeat)end20('Abgebrochen.')}return}
 if(captureKey18(e))return;
 if(dlg.open&&/^(arrow|enter$|tab$|home$|end$| $)/.test(raw))k=raw;
 if(dlg.open){if(mapKey14(e))return;if(k==='m'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();if(dlg.classList.contains('mapOpen'))close();else if(!photo)openMap13();return}if(k==='v'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&!e.target.closest?.('select,input')){e.preventDefault();full()}else menuKeys(e);return}
 if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
 if(raw===' '&&e.target.matches?.('button:focus-visible')&&e.target===document.activeElement)return;
 if(!['m','g','b','w','a','s','d','shift','arrowleft','arrowright','arrowup','arrowdown',' ','e','x','q','r','f','c','t','h','1','2','3','4','v','p','escape'].includes(k))return;
 e.preventDefault();if(e.repeat)return;
 if(stepLook32&&Object.hasOwn(lookKeys32,k)&&!keys.has(k))nudge32(...lookKeys32[k],false);
 keys.add(k);act(k)
};
/*BLICK32*/
/*TWIN*/
/*MAP13*/
lookEl.onpointerdown=e=>{if(look||dlg.open||e.button!==0||e.pointerType==='touch'&&hud.classList.contains('touch'))return;look={id:e.pointerId,x:e.clientX,y:e.clientY};lookEl.setPointerCapture(e.pointerId);c.focus()};
lookEl.onpointermove=e=>{if(look?.id===e.pointerId){yaw=wrap(yaw+(e.clientX-look.x)*.006);pitch=clamp(pitch+(e.clientY-look.y)*.005,.04,.95);look.x=e.clientX;look.y=e.clientY}};
lookEl.onlostpointercapture=lookEl.onpointerup=lookEl.onpointercancel=e=>{if(e.pointerId===look?.id)look=null};
lookEl.onwheel=e=>{e.preventDefault();e.stopPropagation();zoom=clamp(zoom+e.deltaY*.009,4,12)};
addEventListener('pageshow',e=>{if(e.persisted){zero();menu();resize()}});
addEventListener('pagehide',()=>{zero();if(!dlg.open)menu()});
addEventListener('blur',()=>{zero();if(!dlg.open)menu()});document.addEventListener('visibilitychange',()=>{zero();if(document.hidden){if(!dlg.open)menu();sound?.suspend().catch(()=>{})}});
if(!cpuOnly)c.addEventListener('webglcontextlost',()=>{indexBuffer=foxBuffer=null;resetSkin9();forgetPhoto();zero();menu();panel10();$('apPerf').textContent='Grafik unterbrochen. Warte auf Wiederherstellung.'});
if(!cpuOnly)c.addEventListener('webglcontextrestored',()=>{if(!lost)c.empty40=true;$('apPerf').textContent=lost?'Grafikfehler. Stand sichern und Datei neu öffnen.':'Grafik wieder verfügbar.';zero();panel10()});
const root8=document.documentElement;
function applyType(){
 const big=parseFloat(getComputedStyle($('apVoice')).fontSize)>=18||root8.classList.contains('doubleType');
 root8.classList.toggle('readable',big);
 $('apType').setAttribute('aria-pressed',String(root8.classList.contains('doubleType')))
}
$('apType').onclick=()=>{root8.classList.toggle('doubleType');applyType();$('apType').scrollIntoView({block:'nearest'})};
if(window.ResizeObserver)new ResizeObserver(applyType).observe($('apTypeProbe'));
applyType();
$('start').click();S.mode='follow';S.autoQuality=false;automatic=true;S.quality=top22();$('apRes').value='auto';S.p=[hero.x,hero.y,hero.z];S.day=0;S.showMap=false;resize();touch(matchMedia('(pointer:coarse)').matches||innerWidth<730);refresh();hud.hidden=false;$('apLoading').hidden=true;badge25();window.apReady=true;
if(window.__AP_TEST__===true){
 window.probe=()=>({renderer:renderStatus(),faces:lastSoftFaces,detour:waypoint?.bonus??-1,ready:!!ready(),assisted,cleared:[...logsCleared],frame:S.frame,hero,sticks:[sx,sy,cx,cy],held:[walkStick.active,cameraStick.active],isCat,stage,clock,time:S.time,yaw,pitch,zoom,dlg:dlg.open,air:hero.air,sound:sound?.state,glLost:lost,bytes:isCat?catOut.byteLength:r95FoxRig.byteLength,following,contactReport});
 // Dedicated disposable test page. Keep the map and simulation, isolate one pursuit.
 const homes27=dogs23.map(d=>[d.hx,d.hz]);
 function trial27({hund,seed,katze,x,z,X,Z}){
  clock=stage=0;isCat=katze;logsCleared.clear();book23.fill(0);bag23=[];flies23.length=0;
  rnd23=seed>>>0;
  const d=newDog23(hund,...homes27[hund]);dogs23.splice(0,dogs23.length,d);
  set25();back();hero=fresh(x,z);yaw=0;refresh();
  Object.assign(d,{x:X,z:Z,y:floorAt(X,Z),h:Math.atan2(x-X,Z-z),t:9,far:false});
  return d
 }
 window.qa={probe31:()=>({windClock:S.time,rush:rush23,level:level23,markers,active:!!check20}),homes27,trial27,talente:{level:level25,set:set25,free:free25,earned:earned25,me:()=>me25(),hearts:hearts25,has:has25,rest:rest25,ready:()=>ready25(),base:base25,perks:perks25,plus:plus25,count:()=>flights25,wind:()=>wind25.length,noise:()=>noise23,held:()=>held23s,mercy:()=>mercy25},tail23,dust:()=>dust24.length,dogs:dogs23,flies:flies23,bag:()=>bag23,book:book23,dogMode:m=>{$('hunde23').value=m;$('hunde23').onchange({target:{value:m}})},hero:()=>hero,cover:()=>cover23,alarm:alarm23,floor:floorAt,sole:(x,z,y)=>{level23=y;return sole23(x,z)},climbs:climbs23,hides:hides23,tops:tops23,spots:spots23,world18:()=>master,veil18:()=>veil18,faded18,fades18,snapshot10:()=>record10,parts11:()=>phases11,raster10:(ref,w,t,classic=false)=>{
  classic17=classic;
  reference10=ref;bypassCache=true;S.motionPaused=false;S.wind=w;S.time=t;
  return softDraw(camera(0))
 },lens14:()=>({...lens14,pointers:fingers14.size,selected:selected13,meters:routePreview13.reduce((sum,p,i)=>sum+dist(p,i?routePreview13[i-1]:hero),0)}),place14:p=>{choose13(p);if(!$('mark13').disabled)$('mark13').click()},world13:()=>({places:places13,pin:pin13,quest:quest13,trail,spans:spans13,walls:walls13,region:region13(hero)}),visible13,decode13,save13,padOf20,mapping20,useMapping20,span20:v=>span20=v,cpuStats:()=>cpuStats,skipCache:v=>bypassCache=v,skinStats,prepare9,skipSkin:v=>skipSkin=v,cpuOnly,stream:streamInfo,pose,encode8,decode8,body8,layout,fox:r95FoxRig,draw,selectTab,reportTimes,timeSample,resetTimes,run:n=>{for(let i=0;i<n;i++)step(1/60)},jobs,act,keys,valid,logs:apLogs,gl,mesh,camera,obstacles,pathTo,catBase,catIndices:cat.f,road:xaRoadMid,soleLists,aim:(a)=>yaw=a,here:(x,z)=>{for(const d of dogs23)d.hot=false;hero=fresh(x,z);climb=null;stopGuide();refresh()},height:floorAt,referenceHeight:(x,z)=>r94bSurface(x,z)+(Math.abs(x-xaRoadMid(z))<1.4?.04:0)};
}
let dropped=0;
/*DISPLAY*/
// Round absolute timestamps once per boundary. Same first step and catch-up cap as before.
function cap(previous,now){
 if(photo||still40)return 0;
 if(previous===null)return 1000000;
 const us=Math.round(now*1000)-Math.round(previous*1000);
 if(us>116666){dropped+=us/1000000-7*FIXED;return 7000000}
 return us*60
}
function light(next){
 active9=next.program;
 if(!('apLight' in next)){next.apLight=gl.getUniformLocation(next.program,'uApOne');next.apDog=gl.getUniformLocation(next.program,'uApTwo')}
 if(next.apDog){let d=null,q=1600;if(!check20)for(const e of dogs23)if(!e.far){const m=(e.x-hero.x)**2+(e.z-hero.z)**2;if(m<q){q=m;d=e}}gl.uniform4f(next.apDog,d?.x??0,d?.z??0,d?.h??0,d?.air?.5:d?1:0)}
 if(!('sight18' in next)){next.sight18=gl.getUniformLocation(next.program,'uSight');next.veil18=gl.getUniformLocation(next.program,'uVeil')}
 if(next.sight18){gl.uniform3f(next.sight18,veil18.x,veil18.y,veil18.z);gl.uniform2f(next.veil18,veil18.leaves,veil18.bark)}
 gl.uniform4f(next.apLight,hero.x,hero.z,hero.h,1-.8*clamp((hero.y-shade23(hero))/1.6,0,1))
}
return {prepare9,software,veiled:()=>veil18.leaves>0||veil18.bark>0,compact:preferLight,position:()=>[hero.x,hero.z],cap,light,step,camera:dt=>still40?camera40():camera(dt),mesh,paused,draw,present,fit39}
