// Movement with momentum. Speeds in m/s: the pace rises with the stick, the last quarter of its way is the sprint
// and the full speed lies on the rim. Going up a jump is slower than coming down, which feels less like floating.
const JOG23=4.05,UP23=15,DOWN23=21,calm23=matchMedia('(prefers-reduced-motion: reduce)');
const pace23=a=>a<=.74?JOG23*a/.74:lerp(JOG23,top25(),((a-.74)/.26)**1.35);
// Full speed of the animal in play. A fox with a head start runs faster for a moment.
const top25=()=>me25().top*(boost25>clock?1.12:1);
// A short buzz on phones that can. Off with reduced motion, and there is a switch.
let buzzOn23=!calm23.matches;
function buzz23(ms){if(buzzOn23&&hud.classList.contains('touch'))try{navigator.vibrate?.(ms)}catch{}}
let rush23=0,held23=false,rim23=0;
// Chase the wanted velocity. Speeding up to a jog is quick, the sprint takes a run-up. How long, how tight the curves are and
// how much speed is left after them depends on the animal.
function drive23(p,wx,wz,dt){
 const now=Math.hypot(p.mx,p.mz),want=Math.hypot(wx,wz),m=me25();
 // A great leap is not slowed down by the stick.
 if(p.air&&surge25>0&&now>want&&want>0){wx*=now/want;wz*=now/want}
 const top=want>now?Math.min(want,Math.max(JOG23,now)+(p.air?5:m.start*(boost25>clock?1.6:1))*dt):Math.max(want,surge25>0?now:0);
 if(want>top&&want>0){wx*=top/want;wz*=top/want}
 // Let go on top of a bale or rock and the claws hold: at full speed it would slide off the far side again.
 const dx=wx-p.mx,dz=wz-p.mz,d=Math.hypot(dx,dz),most=(p.air?m.air:want<.05?(p.top?130:38):m.steer)*dt,k=d>most?most/d:1,along=p.mx*wx+p.mz*wz;
 p.mx+=dx*k;p.mz+=dz*k;
 // Good balance carries the speed round the bend.
 const after=Math.hypot(p.mx,p.mz);if(!p.air&&now>JOG23+1&&top>=now-.01&&along>0&&after<now&&after>.1){const s=lerp(after,now,m.keep)/after;p.mx*=s;p.mz*=s}
}
// The nearest tree a cat could hold on to. With a heading, one in front wins over one at its side.
function tree23(x,z,reach,h){
 let best=null,d=9;
 for(const t of climbs23){
  const q=Math.hypot(t.x-x,t.z-z)-t.R;if(q>=reach)continue;
  const score=q+(h===undefined?0:.5*Math.abs(wrap(Math.atan2(t.x-x,z-t.z)-h)));if(score<d){d=score;best=t}
 }
 return best
}
// `run` is the speed up the trunk that a run-up leaves. A cat adds it to its climb, a fox has nothing else.
function grab23(t,auto=0,run=0){
 hero.trunk={t,run,ang:Math.atan2(hero.z-t.z,hero.x-t.x),auto,over:0,from:{x:hero.x,y:hero.y,z:hero.z},in:0};
 hero.air=hero.climbing=true;hero.rest=hero.sneak=false;hero.mx=hero.mz=hero.vy=0;hero.top=null;jump=0;stopGuide();stopWalk22()
}
function drop23(){hero.trunk=null;hero.climbing=false;hero.launch=null}
// How far the body is turned up along a trunk or ladder, 0 to 1. It eases in and out, on the way to a bough as well.
// On the way to a ladder it walks upright until it stands at the foot.
const steep24=()=>climb?climb.up:hero.climbing?hero.trunk?.over?1-hero.trunk.over:1:0;
function tip24(dt){const to=steep24(),now=hero.up||0;hero.up=now+clamp(to-now,-7*dt,8*dt);hero.dip=Math.max(0,(hero.dip||0)-5*dt)}
// A fox has no claws to hold on with. Without enough run-up it pushes off again.
function slip24(){
 const k=hero.trunk,dx=Math.cos(k.ang),dz=Math.sin(k.ang);drop23();hero.air=true;hero.mx=dx*3;hero.mz=dz*3;hero.vy=1.2;hero.paws=null;
 tip('Zu wenig Schwung. Mit vollem Anlauf kommt Nigin auf den Baum.',2.4)
}
// Along a trunk: forward climbs, back climbs down, sideways goes round it. `auto` does it alone after one press.
function trunkStep23(x,z,fast,dt){
 const k=hero.trunk,t=k.t,y0=floorAt(t.x+t.R*Math.cos(k.ang),t.z+t.R*Math.sin(k.ang)),was=[hero.x,hero.y,hero.z];
 if(k.over){
  // Swing from the trunk onto the bough.
  k.over=Math.min(1,k.over+dt/.46);const u=k.over*k.over*(3-2*k.over),a=k.ang+wrap(t.a-k.ang)*u,r=lerp(k.from.r,1.42,u);
  hero.x=t.x+r*Math.cos(a);hero.z=t.z+r*Math.sin(a);hero.y=lerp(k.from.y,t.y,u)+.25*Math.sin(pi*u);
  hero.h=wrap(k.from.h+wrap(Math.atan2(Math.cos(t.a),-Math.sin(t.a))-k.from.h)*u);hero.speed=2;hero.phase=(hero.phase+dt*9)%TAU;
  if(k.over>=1){drop23();hero.air=false;hero.y=t.y;hero.top=t.top;hero.speed=hero.vx=hero.vz=0;tip('Oben auf dem Ast · '+press24('e','Abstieg')+(isCat?' klettert hinunter, «Sprung» springt ab.':' springt hinunter.'),2.6)}
  return
 }
 if(jump>0){leapOff23(x,z);return}
 if(Math.hypot(x,z)>.3)k.auto=0;
 const fox=!isCat,up=fox?1:k.auto||clamp(z,-1,1),side=fox?0:k.auto?0:x*Math.sign(Math.sin(yaw-k.ang)||1),rate=(fast?4.6:3)*me25().climb;
 k.in=Math.min(1,k.in+dt/.16);k.ang=wrap(k.ang+side*dt*2.4);
 k.run=Math.max(0,k.run-(fox?me25().slow:13)*dt);if(fox&&k.run<.5){slip24();return}
 hero.y=clamp(hero.y+(fox?k.run:up>0?Math.max(up*rate,k.run):up*rate)*dt,Math.min(y0-.01,hero.y+6*dt),Math.max(t.y-.55,hero.y-6*dt));
 const X=t.x+t.R*Math.cos(k.ang),Z=t.z+t.R*Math.sin(k.ang);
 hero.x=lerp(k.from.x,X,k.in);hero.z=lerp(k.from.z,Z,k.in);hero.h=wrap(hero.h+clamp(wrap(Math.atan2(-Math.cos(k.ang),Math.sin(k.ang))-hero.h),-16*dt,16*dt));
 hero.speed=Math.hypot(hero.x-was[0],hero.y-was[1],hero.z-was[2])/dt;hero.phase=(hero.phase+dt*5.6*Math.min(3,hero.speed))%TAU;hero.vx=hero.vz=0;
 if(up>0&&hero.y>=t.y-.551){k.over=1e-6;k.from={y:hero.y,h:hero.h,r:Math.hypot(hero.x-t.x,hero.z-t.z)}}
 else if(up<0&&hero.y<=y0+.02){drop23();hero.air=false;hero.y=floorAt(hero.x,hero.z);hero.speed=0}
}
// Push off from the trunk, towards the stick or straight away from it.
function leapOff23(x,z){
 const k=hero.trunk,len=Math.hypot(x,z);let dx=Math.cos(k.ang),dz=Math.sin(k.ang);
 if(len>.3){const a=(x*Math.cos(yaw)+z*Math.sin(yaw))/len,b=(x*Math.sin(yaw)-z*Math.cos(yaw))/len;if(a*dx+b*dz>-.2){dx=a;dz=b}}
 drop23();hero.mx=dx*5.4;hero.mz=dz*5.4;hero.vy=5.2;hero.air=true;jump=0;hero.h=Math.atan2(dx,-dz);hero.paws=null
}
// From a bough back to the trunk, head up.
function descend23(){
 const t=climbs23.find(t=>t.top===hero.top);if(!t)return false;
 // Foxes do not climb down head first, they jump: sideways off the bough, where the ground is free.
 if(!isCat){
  const free=s=>{for(let q=.8;q<2.6;q+=.4)if(!valid(hero.x-s*q*Math.sin(t.a),hero.z+s*q*Math.cos(t.a),.05))return q;return 3},s=free(1)>=free(-1)?1:-1;
  hero.top=null;hero.air=true;hero.vy=2.6;hero.mx=-s*4.6*Math.sin(t.a);hero.mz=s*4.6*Math.cos(t.a);hero.paws=null;return true
 }
 grab23(t,-1);hero.trunk.ang=t.a;return true
}
// Everything between two ticks: slide along what blocks, pull up onto what can be reached, land, fall.
function move(p,dx,dz,dt){
 const soft=p.top?.kind==='ast'&&!p.air;
 const inside=wall23(p.x,p.z,p.y,p.air?.06:.3);
 const can=(x,z)=>{
  if(!inside&&wall23(x,z,p.y,p.air?.06:.3))return false;
  if(soft&&heightOn23(p.top,x,z,.14)<p.y-1)return false;
  if(!open23(x,z))return false;
  const t=logAt(x,z);return !t||p.y>=t.y-.015
 };
 const x=p.x,z=p.z;p.pull=false;
 if(p.launch){
  p.launch.t+=dt;const u=clamp(p.launch.t/.48,0,1);
  p.z=p.launch.z+2.05*(u*u*(3-2*u));if(u>=1)p.launch=null;dx=dz=0
 }
 const far=Math.hypot(dx,dz);
 if(far>0){
  // At eleven metres a second one tick is 18 cm: never skip across a thin thing.
  const parts=Math.ceil(far/.12);
  for(let i=0;i<parts;i++){
   const a=dx/parts,b=dz/parts;
   if(can(p.x+a,p.z+b)){p.x+=a;p.z+=b;continue}
   // An edge within reach is for climbing up, not for slipping round it.
   if(edge25(p,dx/far,dz/far))break;
   const okX=can(p.x+a,p.z),okZ=can(p.x,p.z+b);
   if(okX&&(!okZ||Math.abs(a)>=Math.abs(b)))p.x+=a;else if(okZ)p.z+=b;
   if(okX&&Math.abs(a)>.3*far/parts||okZ&&Math.abs(b)>.3*far/parts)continue;
   // Round and turned things: look for the way along them, the smaller detour first.
   for(const q of [.5,-.5,.95,-.95,1.3,-1.3]){
    const c=Math.cos(q)*Math.cos(q),s=Math.sin(q)*Math.cos(q),u=a*c-b*s,v=a*s+b*c;
    if(can(p.x+u,p.z+v)){p.x+=u;p.z+=v;break}
   }
  }
 }
 p.vx=(p.x-x)/dt;p.vz=(p.z-z)/dt;p.speed=Math.hypot(p.vx,p.vz);
 if(far>0&&p.speed<.97*far/dt)blocked23(p,dx/far,dz/far,dt);
 if(p.speed>.05){
  const turn=wrap(Math.atan2(p.vx,-p.vz)-p.h),most=dt*(isCat?catRate14(p.speed):9);p.intent35=clamp(turn,-most,most);
  p.turn=isCat&&!p.air&&!p.perch&&!p.climbing?turnBudget35(p.paws,p.h,p.intent35):p.intent35;
  p.h=wrap(p.h+p.turn);
  p.phase=(p.phase+dt*TAU*Math.min(4.9,p.speed/1.12))%TAU;p.rest=false
 }
 const rock=under23(p.x,p.z,p.air?p.y+.05:p.y+.3),log=logAt(p.x,p.z);
 let y=log?.y??floorAt(p.x,p.z),top=null;if(rock&&rock.y>y){y=rock.y;top=rock.top}
 // Running downhill stays on the ground, however far one tick reaches. A real edge does not.
 if(p.y-y>(p.top||top?.r?.24:.1)+.75*Math.hypot(p.x-x,p.z-z))p.air=true;
 if(p.air){
  p.vy-=(p.vy>0?UP23:DOWN23)*dt;p.y+=p.vy*dt;
  if(p.y<=y&&p.vy<=0){p.air=false;p.y=y;p.fell=-p.vy;p.dip=clamp((p.fell-5)/7,0,1);p.vy=0;p.top=top;p.coy=0;const s=1-hard25(p.fell);p.mx*=s;p.mz*=s}else{p.top=null;
   // Jumping uphill the ground may rise faster than the leap: it carries the animal, which never sinks in.
   if(p.y<y)p.y=y}
 }else{p.y=y;p.top=top}
}
// The edge right ahead that the animal can pull itself up on, if it is in the air.
function edge25(p,ux,uz){
 if(!p.air)return null;
 const w=wall23(p.x+ux*.34,p.z+uz*.34,p.y,.06);return w&&w.y>p.y&&w.y-p.y<=me25().pull?w:null
}
// Something is in the way. A cat holds on to trees, a fox at a sprint runs up the trunk, both animals pull themselves up what is within reach,
// and at a sprint they take a low obstacle in their stride.
function blocked23(p,ux,uz,dt){
 const want=Math.hypot(p.mx,p.mz),w=edge25(p,ux,uz);
 if((isCat&&p.air||want>6.5)&&!climb){
  const t=tree23(p.x,p.z,.16);
  if(t&&(t.x-p.x)*ux+(t.z-p.z)*uz>.72*t.R){grab23(t,want>6.5&&(!p.air||!isCat)?1:0,want>6.5?.92*want+.3*Math.max(0,p.vy):0);buzz23(12);return}
 }
 if(!isCat&&want>2&&!p.air&&!taught23.tree&&tree23(p.x,p.z,.16)){taught23.tree=true;tip('Mit vollem Anlauf rennt Nigin den Stamm hinauf.',2.6)}
 if(w&&want>.5){
  // Hanging on the edge takes the run-up out of it. Otherwise the animal shoots across the top and lands behind it.
  const k=Math.min(1,Math.max(4.4,p.speed)/want);if(p.speed<.5*want){p.mx*=k;p.mz*=k}
  p.vy=Math.max(p.vy,Math.sqrt(2*UP23*(w.y-p.y+.13)));p.pull=true;return}
 p.mx=p.vx;p.mz=p.vz
}
// Looking ahead at speed: a low thing within a stride gets jumped, no key needed.
function stride23(){
 const v=Math.hypot(hero.mx,hero.mz);if(hero.air||v<7||hero.sneak)return;
 const ux=hero.mx/v,uz=hero.mz/v;
 for(let d=.5;d<=.5+v*.085;d+=.2){
  const X=hero.x+ux*d,Z=hero.z+uz*d,w=wall23(X,Z,hero.y,.3),l=logAt(X,Z),y=w?.y??l?.y;
  if(y===undefined)continue;
  if(y-hero.y>1.2||y-hero.y<.2)return;
  beginLeap();hero.air=true;hero.top=null;prey23=null;hero.vy=Math.max(4.9,Math.sqrt(2*UP23*(y-hero.y+.3)));return
 }
}
function leap23(){
 const v=Math.hypot(hero.mx,hero.mz);
 beginLeap();hero.air=true;hero.vy=me25().jump+.9*clamp((v-JOG23)/7,0,1);hero.rest=false;hero.top=null;hero.coy=0;prey23=reach23();hero.cutAt=held23===false?.08:0;jump=0
}
// The share of the pace a hard landing costs: from a bough or a stack of bales, never after a jump of its own on the flat.
const hard25=fell=>clamp((fell-1.183*(me25().jump+1.7))/4,0,1)*me25().land;
// Letting go early makes a shorter hop, but never a useless one.
function release23(){held23=false;if(hero.air&&hero.vy>4.3&&!hero.trunk&&!assisted&&!climb)hero.vy=4.3}
