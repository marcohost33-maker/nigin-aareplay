// Six dogs, each with its own meadow. They see in a cone, hear footsteps, grow suspicious step by step,
// search where they last noticed something and give chase. Nobody gets hurt.
// A chase: a moment of warning, a burst, then the dog tires. At that speed it runs wide curves and answers a moment
// late, so a sharp turn right before its nose makes it overshoot. With a good start a runner gets away on a straight
// line, close by only hiding, climbing and turning help. A catch costs a heart, butterflies go with the last one.
// Rules for the player: high up is safe, and no dog pushes into a bush, it waits outside for a while.
// Tall grass hides you only from those who did not see you go in.
const homes23=[[-72,206],[-2,-66],[-222,258],[126,98],[256,-250],[-306,-130]];
const GRIP24=11,LATE24=17;
// How the dogs behave in each mode: burst speed in m/s and for how long, share of the warning, how far they see, how fast
// they grow suspicious, seconds of peace afterwards.
const modes25={wach:{burst:15,rush:7,warn:1,see:.82,grow:.8,calm:15},scharf:{burst:15.6,rush:7,warn:.6,see:1,grow:1,calm:9},sanft:{burst:8.7,rush:11,warn:1,see:.82,grow:.8,calm:15}};
const mode25=()=>modes25[dogMode23]||modes25.wach;
const headStart29=m=>m.warn*mode25().warn+extra26;
function preview29(){
 const on=Object.hasOwn(modes25,dogMode23);
 $('vorlauf26').disabled=!on;
 label('hilfe29',on?'Nächste Jagd · Nigin '+num25(headStart29(able25[0]),2)+' s · Digi Cat '+num25(headStart29(able25[1]),2)+' s.'+
  (dogs23.some(d=>d.state==='jagt')?' Die laufende Jagd behält ihren Vorsprung.':''):
  'Keine Jagd in diesem Modus. Die Auswahl bleibt erhalten.')
}
// Caught again and again, they ease off a little. Shaking one off takes that back.
const burst25=()=>mode25().burst*(1-.04*mercy25);
let past24=[],shove25=0,nine25=0;
// Where the dog believes you are: what it saw a moment ago, carried on in a straight line. A sharp turn proves it wrong.
function guess24(){
 const n=past24.length,a=past24[0],b=past24[Math.min(3,n-1)];if(n<5)return hero;
 const k=(n-1)/3,dx=(b.x-a.x)*k,dz=(b.z-a.z)*k;return Math.hypot(dx,dz)<5?{x:a.x+dx,z:a.z+dz}:hero
}
let rnd23=0x2f6e2b1;const dice23=()=>{rnd23=Math.imul(rnd23^rnd23>>>15,rnd23|1);rnd23^=rnd23+Math.imul(rnd23^rnd23>>>7,rnd23|61);return ((rnd23^rnd23>>>14)>>>0)/4294967296};
const newDog23=(b,x,z)=>({breed:b,hx:x,hz:z,x,z,y:floorAt(x,z),h:dice23()*TAU,vy:0,air:false,speed:0,phase:dice23(),rate:1,time:dice23()*9,state:'streift',t:1,sit:0,lie:0,nod:0,look:0,jaw:0,mood:.4,wag:.2,alert:0,tilt:0,
 doubt:0,sees:false,seen:-9,knows:false,calm:0,last:null,goal:null,plan:[],check:dice23()*.2,open:false,bark:0,side:1,since:0,stuck:0,far:true});
const dogs23=homes23.map(([x,z],i)=>{const p=free23(x,z);return newDog23(i,p.x,p.z)});
const taught23={dog:false,fly:false,tree:false,grass:false};
let dogMode23='wach',cover23=null,noise23=0,crumbs23=[],held23s=0,hearts23=[];
const bush23in=()=>cover23?.kind==='busch',
 safe23=()=>highUp23(hero)||bush23in();
const coverAt23=p=>p.air||p.trunk||p.perch||p.y>floorAt(p.x,p.z)+.5?null:hides23.find(t=>Math.hypot(t.x-p.x,t.z-p.z)<t.r-.12)||null;
const highUp23=p=>!!(climb||p.perch)||p.y-floorAt(p.x,p.z)>1.02&&!!(p.trunk||p.top||!p.air);
// Is the straight line from the eyes of the dog to the animal free? Houses, trunks, bushes and stacks block it.
function line23(d){
 const q=Math.hypot(hero.x-d.x,hero.z-d.z),n=Math.ceil(q/.45),y0=d.y+1.15,y1=hero.y+.6;
 for(let i=1;i<n;i++){
  const u=i/n,x=lerp(d.x,hero.x,u),z=lerp(d.z,hero.z,u),y=lerp(y0,y1,u);
  if(blocked13(x,z,-.12,hero.trunk?.t||hero.perch||(climb&&climb.t)||null))return false;
  if(floorAt(x,z)>y)return false;
  const list=near23(x,z);if(list)for(const t of list)if(t.lo<y&&heightOn23(t,x,z)>y)return false;
  if(q*u>1.5&&q*(1-u)>.3)for(const t of hides23)if(t!==cover23&&Math.abs(t.x-x)<t.r&&Math.abs(t.z-z)<t.r&&Math.hypot(t.x-x,t.z-z)<t.r-.25&&y<floorAt(t.x,t.z)+1.4)return false
 }
 return true
}
function bark23(d,n=1,gain=1){
 d.bark=clock+.16;const q=Math.hypot(hero.x-d.x,hero.z-d.z),b=breeds23[d.breed],pan=Math.sin(wrap(Math.atan2(d.x-hero.x,hero.z-d.z)-yaw))*.8;
 for(let i=0;i<n;i++)woof23(i*.27,b.voice,gain*.34/(1+q/9),pan)
}
// Capture once per pursuit. Changing animals cannot extend a running warning.
let extra26=0;
function set23(d,state,t=0){
 d.warn26=state==='jagt'?headStart29(me25()):0;
 d.hold=0;d.state=state;d.t=t;d.since=0;d.stuck=0;d.goal=null;d.plan=[]}
const dogOk23=(x,z)=>valid(x,z,.22);
// Without a reason a dog walks round bushes and tall grass. Inside one it may always leave.
const shy23=(d,x,z)=>!hides23.some(t=>(t.kind==='busch'||!d.knows&&d.state!=='jagt')&&Math.abs(t.x-x)<3&&Math.abs(t.z-z)<3&&Math.hypot(t.x-x,t.z-z)<t.r+.45&&Math.hypot(t.x-d.x,t.z-d.z)>=Math.hypot(t.x-x,t.z-z));
// One step towards a point: turn, speed up, look for the way round. Logs are hopped over.
function trot23(d,x,z,pace,dt){
 const dx=x-d.x,dz=z-d.z,q=Math.hypot(dx,dz);if(q<.12){d.speed=Math.max(0,d.speed-14*dt);return q}
 const want=Math.atan2(dx,-dz),run=d.state==='jagt';let best=null;
 for(const o of [0,.35,.7,1.1,1.55,2.1]){
  for(const s of o?[d.side,-d.side]:[1]){
   const a=want+o*s,l=Math.min(q,.75+d.speed*(run?.2:.05));
   const X=d.x+Math.sin(a)*l,Z=d.z-Math.cos(a)*l;
   if(dogOk23(X,Z)&&shy23(d,X,Z)&&(!run||dogOk23((X+d.x)/2,(Z+d.z)/2))&&dogOk23(d.x+Math.sin(a)*.3,d.z-Math.cos(a)*.3)){best=a;if(o>.3)d.side=s;break}
  }
  if(best!==null)break
 }
 if(best===null){d.speed=0;d.stuck+=dt;return q}
 // The faster, the wider: the paws hold only so much sideways.
 const turn=wrap(best-d.h),most=(run?Math.min(6.5,GRIP24/Math.max(1,d.speed)):d.speed>5?6.5:5)*dt;d.skid=run&&d.speed>6&&Math.abs(turn)>.9;d.h=wrap(d.h+clamp(turn,-most,most));
 const slow=Math.abs(turn)>1.2?.25:Math.abs(turn)>.6?.6:1,v=Math.min(pace*slow,q<2.2&&pace<6?Math.max(.7,q*1.6):pace);
 d.speed+=clamp(v-d.speed,-16*dt,(run?12:9)*dt);
 const X=d.x+Math.sin(d.h)*d.speed*dt,Z=d.z-Math.cos(d.h)*d.speed*dt;
 if(dogOk23(X,Z)){d.x=X;d.z=Z;d.stuck=Math.max(0,d.stuck-dt)}
 else{const a=best,s=d.speed*dt*.7,U=d.x+Math.sin(a)*s,V=d.z-Math.cos(a)*s;if(dogOk23(U,V)){d.x=U;d.z=V;d.stuck+=dt*.3}else{d.stuck+=dt;d.speed*=.8}}
 const ahead=logAt(d.x+Math.sin(d.h)*(.5+d.speed*.16),d.z-Math.cos(d.h)*(.5+d.speed*.16));
 if(ahead&&!d.air&&d.y<ahead.y-.2){d.air=true;d.vy=4.4+.6*(ahead.y-d.y)}
 return q
}
const face23to=(d,x,z,dt)=>{const turn=wrap(Math.atan2(x-d.x,d.z-z)-d.h);d.h=wrap(d.h+clamp(turn,-3.6*dt,3.6*dt));d.speed=Math.max(0,d.speed-12*dt);return Math.abs(turn)};
function wander23(d,r){
 for(let i=0;i<14;i++){
  const a=dice23()*TAU,q=r*Math.sqrt(dice23()),x=d.hx+q*Math.cos(a),z=d.hz+q*Math.sin(a);
  if(Math.hypot(x-d.x,z-d.z)>4&&dogOk23(x,z)&&!logAt(x,z)&&visible13(d,{x,z}))return {x,z}
 }
 return null
}
// Where to look after losing the trail: the last spot, then around it, and close by the next hiding place.
function search23(d){
 const l=d.last,plan=[{x:l.x,z:l.z}];
 const h=hides23.map(t=>({t,q:Math.hypot(t.x-l.x,t.z-l.z)})).filter(e=>e.q<11).sort((a,b)=>a.q-b.q)[0];
 for(let i=0;i<3;i++)for(let k=0;k<8;k++){const a=dice23()*TAU,q=4+4*dice23(),p={x:l.x+q*Math.cos(a),z:l.z+q*Math.sin(a)};if(dogOk23(p.x,p.z)&&visible13(l,p)){plan.push(p);break}}
 if(h){const a=Math.atan2(l.z-h.t.z,l.x-h.t.x)+(dice23()-.5),r=h.t.r+1.15,p={x:h.t.x+r*Math.cos(a),z:h.t.z+r*Math.sin(a)};if(dogOk23(p.x,p.z))plan.splice(2,0,p)}
 return plan
}
function perceive23(d,q,dt){
 const calm=d.calm>0?.3:1,off=Math.abs(wrap(Math.atan2(hero.x-d.x,d.z-hero.z)-d.h-d.look*.8));
 let reach=(hero.sneak||hero.rest?10.5:hero.speed>6?30:22)*(off<.95?1:off<1.75?.42:.13)*calm*me25().seen*mode25().see;
 if(q<3&&!cover23)reach=Math.max(reach,3);
 // Dogs rarely look up.
 if(highUp23(hero))reach*=.4;
 if(cover23&&!d.knows)reach=hero.speed>2.4?4.2:d.state==='sucht'?2.05:1.3;
 if((d.check-=dt)<=0){d.check=.13;d.open=q<Math.max(reach,d.state==='jagt'?34:0)&&line23(d)}
 // In a chase it keeps its eyes on you further round and further away.
 if(d.state==='jagt'&&!(cover23&&!d.knows)&&!d.calm)reach=Math.max(reach,off<1.9?32:9);
 d.sees=d.open&&q<reach;
 if(d.sees){d.seen=clock;d.last={x:hero.x,z:hero.z};d.doubt+=dt*lerp(3.4,.62,Math.min(1,q/reach))*(cover23&&!d.knows?.34:1)*calm*mode25().grow}
 else{
  if(noise23>q&&d.calm<=0){d.doubt=Math.max(d.doubt,Math.min(.72,d.doubt+dt*lerp(1.5,.5,q/noise23)));d.last={x:hero.x,z:hero.z};d.heard=clock}
  else d.doubt=Math.max(0,d.doubt-dt*(d.state==='sucht'?.05:.17))
 }
 d.doubt=Math.min(1.15,d.doubt)
}
function hunt23(d,q,dt){
 const high=highUp23(hero),flat=visibleWay23(d);
 if(d.sees)d.lost=0;else d.lost=(d.lost||0)+dt;
 if(cover23&&d.lost<.35&&q<7)d.knows=true;
 // Tired, too far from home, or nothing left to follow.
 if(d.since>19||Math.hypot(d.x-d.hx,d.z-d.hz)>108){bark23(d);set23(d,'heim');d.doubt=0;d.calm=mode25().calm;d.knows=false;return}
 if(high&&q<5.2&&(d.sees||q<3)){set23(d,'bellt',6.5);return}
 if(bush23in()&&d.knows&&q<cover23.r+1.5){set23(d,'bellt',5.5);return}
 if(d.lost>2.6&&!d.knows){d.doubt=.7;set23(d,'sucht',13);d.plan=search23(d);return}
 let to=d.last||hero;
 if(d.sees||d.knows)to=guess24();
 if(!flat){for(let i=crumbs23.length-1;i>=0;i--)if(Math.hypot(crumbs23[i].x-d.x,crumbs23[i].z-d.z)<26&&visible13(d,crumbs23[i])){to=crumbs23[i];break}}
 const t=d.since;
 // The warning: it stops, stares and barks before it runs.
 const m=mode25(),top=burst25(),low=Math.min(top,8.2);
 // Baffled by a great leap or pushed aside: it slides to a stop and looks.
 if(d.awe>0){d.awe-=dt;d.skid=d.speed>5;d.speed=Math.max(0,d.speed-26*dt);d.hold=0;const X=d.x+Math.sin(d.h)*d.speed*dt,Z=d.z-Math.cos(d.h)*d.speed*dt;if(d.speed>.4&&dogOk23(X,Z)){d.x=X;d.z=Z}else d.speed=0;return}
 if(t<d.warn26){d.hold=0;face23to(d,hero.x,hero.z,dt);return}
 trot23(d,to.x,to.z,t<m.rush?top:t<m.rush+3?lerp(top,low,(t-m.rush)/3):lerp(low,6,Math.min(1,(t-m.rush-3)/6)),dt);
 if(d.stuck>1.4){set23(d,'bellt',3);return}
 // It has to get hold first: a heavy animal slips away from a short touch.
 if(q<1.5&&Math.abs(hero.y-d.y)<1&&!safe23()&&!held23s){d.hold=(d.hold||0)+dt;if(d.hold>=me25().grip)caught23(d)}else d.hold=Math.max(0,(d.hold||0)-2*dt)
}
function visibleWay23(d){
 if((d.way=(d.way||0)-1)<=0){d.way=9;const p=d.sees||d.knows?hero:d.last;d.clear=!!p&&!logAt(p.x,p.z)&&valid(p.x,p.z)&&visible13(d,p,.05)}
 return d.clear
}
function caught23(d){
 const b=breeds23[d.breed],i=+isCat;d.hold=0;
 if(has25('rempler')&&hero.speed>8&&shove25<=clock){
  // Shoulder first: the dog slides off to the side and needs a moment.
  const s=Math.sign(wrap(Math.atan2(d.x-hero.x,hero.z-d.z)-hero.h))||1;d.slip={x:s*Math.cos(hero.h),z:s*Math.sin(hero.h),v:7};
  shove25=clock+15;d.speed=0;d.awe=1.6;bark23(d,1,.6);buzz23(35);puff24(d.x,d.y,d.z,10,.2,2);whoosh25(.6);tip('Rempler! '+b.name+' kugelt zur Seite.',1.8);return
 }
 let left=--hearts25[i];result27(d,'fang');mercy25=Math.min(3,mercy25+1);heal25[i]=0;
 if(left<1&&has25('neun')&&nine25<=clock){left=hearts25[i]=1;nine25=clock+90;tip('Neun Leben! '+b.name+' schleckt dich ab, das letzte Herz bleibt.',2.8)}
 else if(left>0)tip(b.name+' hat dich erwischt und schleckt dich ab! Noch '+(left>1?left+' Herzen.':'ein Herz.')+(left===1?' Ruhen und Verstecke heilen.':''),2.8);
 else{
  // The last heart: a nap, and what flew along flies off. Nobody loses more than that.
  const n=Math.min(3,bag23.length);for(let k=0;k<n;k++)lose23();hearts25[i]=me25().hearts;
  tip(b.name+' hat dich erwischt! '+(isCat?'Digi Cat':'Nigin')+' verschnauft.'+(n?' '+(n>1?n+' Falter entwischen.':'Ein Falter entwischt.'):''),3)
 }
 held23s=me25().hold+(left>0?0:.9);hero.mx=hero.mz=0;hook25=null;stopWalk22();buzz23([30,50,30]);bark23(d,2,.7);
 for(let i=0;i<7;i++)hearts23.push({x:(hero.x+d.x)/2+.5*(dice23()-.5),y:hero.y+.7+.3*dice23(),z:(hero.z+d.z)/2+.5*(dice23()-.5),t:-.12*i,w:dice23()*6});
 for(const e of dogs23)if(e!==d&&(e.hot||e.state==='jagt')){e.hot=false;e.knows=false;e.doubt=0;e.calm=9;set23(e,'heim')}
 set23(d,'froh',5);d.doubt=0;d.calm=mode25().calm+9;d.knows=false
}
function dogStep23(d,dt){
 const q=Math.hypot(hero.x-d.x,hero.z-d.z);d.far=q>125||dogMode23==='keine';
 if(d.far){
  if(d.state!=='streift'||Math.hypot(d.x-d.hx,d.z-d.hz)>30){const f=free23(d.hx,d.hz);d.x=f.x;d.z=f.z;d.y=floorAt(d.x,d.z);d.air=false;d.doubt=0;d.knows=false;set23(d,'streift',1)}
  return
 }
 d.time+=dt;d.since+=dt;d.t-=dt;d.skid=false;d.calm=Math.max(0,d.calm-dt);const was=d.state;let nod=0,look=0,jaw=0,mood=.4,wag=.25,alert=0,sit=0,lie=0,dig=false;
 const tame=dogMode23==='zahm';
 if(d.slip){const X=d.x+d.slip.x*d.slip.v*dt,Z=d.z+d.slip.z*d.slip.v*dt;if(dogOk23(X,Z)){d.x=X;d.z=Z}d.slip.v-=18*dt;if(d.slip.v<=0)d.slip=null}
 if(d.state!=='jagt')d.awe=0;
 if(d.state==='froh')d.doubt=0;else if(!tame)perceive23(d,q,dt);
 const calmState=d.state==='streift'||d.state==='heim'||d.state==='ruht'||d.state==='schnuppert';
 if(!tame&&calmState&&d.doubt>.33){set23(d,'horcht',2.1);bark23(d,1,.5);if(!taught23.dog){taught23.dog=true;tip(breeds23[d.breed].name+' hat etwas bemerkt. '+(isCat?'Versteck dich im Busch oder klettere auf einen Baum.':'Versteck dich im Busch, oder renn mit Anlauf auf einen Baum.'),3.2)}}
 if(!tame&&d.doubt>=1&&d.state!=='jagt'&&d.state!=='bellt'&&d.state!=='froh'){set23(d,'jagt');d.lost=0;d.hot=true;d.hold=0;if(has25('blitz'))boost25=clock+2.5;bark23(d,2);buzz23(28);if(cover23&&q<2.6)d.knows=true}
 if(tame&&calmState&&q<13&&q>1.8&&!highUp23(hero)&&d.calm<=0&&line23(d))set23(d,'freund',9);
 switch(d.state){
  case 'streift':
   if(!d.goal){if(d.t<=0)d.goal=wander23(d,27)||{x:d.hx,z:d.hz};d.speed=Math.max(0,d.speed-8*dt)}
   else if(trot23(d,d.goal.x,d.goal.z,1.9+(d.breed%3)*.35,dt)<.6||d.stuck>1.2||d.since>26){const r=dice23();set23(d,r<.55?'schnuppert':r<.85?'ruht':'streift',2+3.5*dice23());d.pose=dice23()}
   look=.5*Math.sin(d.time*.8)*Math.max(0,Math.sin(d.time*.31));break;
  case 'schnuppert':
   nod=-1.12;wag=.5;mood=.45;look=.35*Math.sin(d.time*1.7);d.speed=Math.max(0,d.speed-8*dt);dig=d.pose<.3;if(d.t<=0)set23(d,'streift',.2);break;
  case 'ruht':
   d.speed=Math.max(0,d.speed-8*dt);if(d.speed<.05){if(d.pose<.5)sit=1;else lie=1}jaw=.18+.05*Math.sin(d.time*11);look=.6*Math.sin(d.time*.6);if(d.t<=-3)set23(d,'streift',.3);break;
  case 'horcht':
   alert=1;mood=.75;wag=.08;if(d.last)face23to(d,d.last.x,d.last.z,dt);nod=.12;look=.18*Math.sin(d.time*2);
   if(d.doubt<.2)set23(d,'streift',.6);else if(d.t<=0){if(d.doubt>.45&&d.last){set23(d,'sucht',11);d.plan=search23(d)}else if(d.t<-1.2)set23(d,'streift',.4)}break;
  case 'sucht':{
   alert=.6;mood=.55;wag=.3;const p=d.plan[0];
   if(!p||d.t<=0){d.doubt=Math.min(d.doubt,.2);d.knows=false;set23(d,'heim');break}
   if(d.goal){nod=-1.05;look=.5*Math.sin(d.time*2.6);d.speed=Math.max(0,d.speed-12*dt);if((d.goal.wait-=dt)<=0){d.goal=null;d.plan.shift()}}
   else if(trot23(d,p.x,p.z,3.9,dt)<.7||d.stuck>.8){d.goal={wait:1.1+.6*dice23()};d.stuck=0}
   break}
  case 'jagt':alert=.8;mood=.5;wag=.4;jaw=.32+.12*Math.sin(d.time*14);if((d.yap=(d.yap??1.4)-dt)<=0){d.yap=1.5+dice23();bark23(d)}hunt23(d,q,dt);break;
  case 'bellt':{
   alert=1;mood=1;wag=.35;const turn=face23to(d,hero.x,hero.z,dt);nod=clamp((hero.y-d.y-1)*.28,0,.75);
   if((d.yap=(d.yap??0)-dt)<=0){d.yap=.95+.5*dice23();bark23(d)}
   if(!safe23()&&d.since>.5&&d.sees){d.lost=0;set23(d,'jagt');break}
   if(d.t<=0){d.doubt=0;d.calm=14;d.knows=false;set23(d,'heim')}break}
  case 'froh':
   jaw=.3+.08*Math.sin(d.time*12);wag=1;mood=.8;if(q<4)face23to(d,hero.x,hero.z,dt);else d.speed=0;
   // Makes room for the head before it sits down.
   if(q<1.75&&q>.05){const s=1.7*dt,X=d.x-(hero.x-d.x)/q*s,Z=d.z-(hero.z-d.z)/q*s;if(dogOk23(X,Z)){d.x=X;d.z=Z;d.speed=1.2}}else sit=1;if(d.t<=0)set23(d,'heim');break;
  case 'freund':
   wag=1;mood=.85;jaw=.25;if(q>2.6)trot23(d,hero.x,hero.z,q>7?5.4:2.8,dt);else{face23to(d,hero.x,hero.z,dt);sit=1}
   if(d.t<=0||q>24){d.calm=14;set23(d,'heim')}break;
  case 'heim':
   if(trot23(d,d.hx,d.hz,3.1,dt)<9||d.since>24||d.stuck>2)set23(d,'streift',.3);break
 }
 if(d.sees&&d.state!=='froh')look=clamp(wrap(Math.atan2(hero.x-d.x,d.z-hero.z)-d.h),-1,1);
 // Vertical: hops over logs, everything else follows the ground.
 const y=logAt(d.x,d.z)?.y??floorAt(d.x,d.z);
 if(d.air){d.vy-=16*dt;d.y+=d.vy*dt;if(d.y<=y&&d.vy<0){d.air=false;d.y=y}}else d.y=y;
 const a=floorAt(d.x+Math.sin(d.h)*.55,d.z-Math.cos(d.h)*.55),b=floorAt(d.x-Math.sin(d.h)*.55,d.z+Math.cos(d.h)*.55),k=1-Math.exp(-dt*9);
 d.tilt+=((d.air?clamp(d.vy*.05,-.25,.25):clamp(Math.atan2(a-b,1.1),-.45,.45))-d.tilt)*k;
 if(d.bark>clock){jaw=.62;nod+=.2}
 const v=d.speed;d.rate=v<1.5?1.05+v*.35:v<5?1.6+v*.27:2.95+(v-5)*.07;d.phase=(d.phase+dt*(v>.05?d.rate:0))%1;
 for(const [n,t,s] of [['nod',nod,6],['look',look,7],['jaw',jaw,22],['mood',mood,5],['wag',wag,5],['alert',alert,8],['sit',sit,4.5],['lie',lie,3.2]])d[n]+=(t-d[n])*(1-Math.exp(-dt*s));
 d.dig=dig&&d.nod<-.8;d.blink=(d.time*.31+d.breed*.37)%1>.965;
 if(was!==d.state&&d.state==='heim')d.wag=.6
}
// Settle after all movement. A catch cancels concurrent pursuits in either array order.
function settle27(d){
 if(d.hot&&dogMode23!=='keine'&&(d.far||d.state==='heim'||d.state==='streift'))shaken25(d);
 if(d.far)d.hot=false
}
function dogs23tick(dt){
 past24.push({x:hero.x,z:hero.z});if(past24.length>LATE24)past24.shift();
 // Trail of the hero for a dog that has no straight way.
 const c=crumbs23[crumbs23.length-1];
 if(!hero.air&&!hero.trunk&&!hero.top&&valid(hero.x,hero.z)&&!logAt(hero.x,hero.z)&&(!c||Math.hypot(c.x-hero.x,c.z-hero.z)>1.1)){crumbs23.push({x:hero.x,z:hero.z});if(crumbs23.length>70)crumbs23.shift()}
 const old=cover23;cover23=coverAt23(hero);
 if(cover23&&!old){rustle23();if(!dogs23.some(d=>!d.far&&(d.state==='jagt'||d.state==='sucht')))tip(cover23.kind==='busch'?'Im Busch versteckt. Hier kommt kein Hund hinein.':'Im hohen Gras versteckt. Bleib ruhig.',1.8);
  else if(cover23.kind==='gras'&&!taught23.grass&&dogs23.some(d=>!d.far&&d.state==='jagt'&&d.sees)){taught23.grass=true;tip('Der Hund hat dich gesehen, da hilft hohes Gras nicht. Lauf zu einem Busch oder nach oben.',2.6)}}
 const v=hero.speed,m=me25(),soft=has25('samt');noise23=(hero.trunk||hero.top?0:cover23?(v>2.6?6:0):hero.sneak||hero.rest?.8:v<.4?0:v<5.2?(soft?0:7.5):(v<8?13:17.5)*(soft?.5:1))*m.loud;
 if(hero.fell>5.5&&!hero.sneak)noise23=Math.max(noise23,1+13*m.land);hero.fell=0;
 if(call23>0){noise23=Math.max(noise23,42);call23=0;for(const d of dogs23)if(!d.far&&Math.hypot(hero.x-d.x,hero.z-d.z)<42&&d.calm<=0&&dogMode23!=='zahm'){d.doubt=Math.max(d.doubt,.62);d.last={x:hero.x,z:hero.z}}}
 for(const d of dogs23)dogStep23(d,dt);
 for(const d of dogs23)settle27(d);
 for(const h of hearts23)h.t+=dt;hearts23=hearts23.filter(h=>h.t<1.7)
}
let call23=0;
// The most pressing dog, for the display.
function alarm23(){
 const nose=has25('nase');let best=null,rank=0,near=Infinity;
 for(const d of dogs23){
  if(d.far)continue;
  const q=Math.hypot(hero.x-d.x,hero.z-d.z);
  const r=d.state==='jagt'?(d.since<d.warn26?4.5:5):d.state==='bellt'?4:d.state==='sucht'?3:d.state==='horcht'?2:
   d.state==='freund'||d.state==='froh'?(q<12?1.2:0):d.doubt>.08?1:nose&&q<70?.5:0;
  if(r>rank||(r>0&&r===rank&&q<near)){rank=r;near=q;best=d}
 }
 return best
}
function resetDogs26(){
 for(const d of dogs23){
  set23(d,'streift',.5);
  d.far=dogMode23==='keine'||Math.hypot(hero.x-d.x,hero.z-d.z)>125;
  d.calm=d.bark=0;d.yap=undefined;d.ende27=null;
  d.doubt=d.speed=d.awe=d.way=d.check=d.lost=0;
  d.knows=d.hot=d.sees=d.open=false;d.slip=d.last=null;
 }
 past24.length=crumbs23.length=0;call23=0;
}
