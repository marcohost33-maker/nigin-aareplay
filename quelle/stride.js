// Heights use the original terrain triangles. Memoise static vertices, never a moving paw.
const heights=new Float64Array(75*75).fill(NaN);
function heightAt(i,j){
 const k=i+j*75;
 if(Number.isNaN(heights[k]))heights[k]=terrain(i*11-406,j*11-406);
 return heights[k]
}
// Cache the two endpoint values, keeping the same operation order at the road lip.
const midA=new Float64Array(76),midB=new Float64Array(76),roadStep=605/75;
for(let n=0;n<76;n++){
 const a=-310+n*roadStep;
 midA[n]=xaPath(a);midB[n]=xaPath(a+roadStep)
}
function roadAt(z){
 const j=Math.floor((z+310)/roadStep),a=-310+j*roadStep;
 return lerp(midA[j],midB[j],(z-a)/roadStep)
}
function trailFloor13(x,z){
 if(x< -100||x> -40||z<60||z>165)return r94bSurface(x,z)+(Math.abs(x-xaRoadMid(z))<1.4?.04:0);
 const i=Math.floor((x+406)/11),j=Math.floor((z+406)/11),u=(x-(11*i-406))/11,v=(z-(11*j-406))/11;
 const A=heightAt(i,j),D=heightAt(i+1,j+1);
 const h=u>=v?A*(1-u)+heightAt(i+1,j)*(u-v)+D*v:A*(1-v)+heightAt(i,j+1)*(v-u)+D*u;
 return h+(Math.abs(x-roadAt(z))<1.4?.04:0)
}
// Each foot has a fixed-step world target. Rendering can be repeated without advancing it.
// Walk: lateral sequence, each hind paw lands a quarter before the fore paw of its own side.
// Trot: diagonal pairs. Sprint: a gallop, both hind paws push off, then both fore paws catch the body, and for a
// moment none is down.
function pawPhase(p,i){
 const offsets=[0,.5,.5,0],run=gaitOf(p).run,walk=p.walkMix&&i>1?.25*p.walkMix:0;
 return (1+p.phase/TAU+lerp(offsets[i],run[i],p.runMix||0)-walk)%1
}
function catRate14(speed){return clamp(14.7-speed,6,9)}
// One source of truth for planner, skin and support solver: does this paw carry?
function pawStands(p,i){
 return !p.air&&(p.paws?p.paws[i].stance:p.speed<.05||pawPhase(p,i)<(p.duty??.56))
}
// One planner, two animals. Lengths are body units (times sc = metres), step/touch/hurry are per tick.
// half, front, hind: paw at rest. hip, height: root of the leg above the paw. leg: reach of the two links.
// tilt, climb: how far a paw follows ground below and above the body's own level.
// inner, outer, along: comfort zone of a planted paw around its rest place. A paw that would leave
// the zone is lifted instead of being dragged along. rise: how high a free paw is carried.
const GAIT18={sc:1.63,half:.16,front:-.3,hind:.3,hip:.145,height:.35,crouch:.075,lie:0,tilt:.16,climb:.2,leg:.452,near:.03,
 inner:.158,outer:.235,along:.28,quick:.5,step:.346,touch:.05,hurry:.1,look:6,slack:.03,settle:8,rise:.04,
 duty:.56,runCut:.19,run:[.05,.95,.5,.4],rock:.1,air:[-.387,.387],rate:catRate14,walkDuty:.12,lift:.095};
const FOX19={sc:1,half:.22,front:-.39,hind:.53,hip:.22,height:.735,crouch:.09,lie:.09,tilt:.3,climb:.5,leg:.925,near:.05,
 inner:.2,outer:.34,along:.44,quick:.5,step:.40,touch:.07,hurry:.1,look:6,slack:.03,settle:9,rise:.12,
 duty:.56,runCut:.12,run:[.05,.95,.5,.4],rock:.085,air:[-.29,.43],rate:()=>9,walkDuty:.12,lift:.15};
const gaitOf=p=>p.gait||GAIT18,homeX=(g,i)=>i%2?g.half:-g.half,homeZ=(g,i)=>i<2?g.front:g.hind;
// How far the body is lowered, in body units: when sneaking, and on steep ground so that the downhill legs still reach.
const lowOf21=p=>p.low??(p.sneak?gaitOf(p).crouch:0);
function pawReach(p,i,x,z,gy=0,slack=0){
 const g=gaitOf(p),side=i%2?1:-1,out=(x-homeX(g,i))*side,lon=z-homeZ(g,i);
 const drop=g.height-lowOf21(p)-gy;
 return out<=g.outer+slack&&out>=-g.inner-slack&&Math.abs(lon)<=g.along+slack&&Math.hypot(x-g.hip*side,lon,drop)<=g.leg+slack*.1
}
function pawBound(p,i,x,z,gy=0){
 const g=gaitOf(p),side=i%2?1:-1,hx=g.hip*side,hz=homeZ(g,i),drop=g.height-lowOf21(p)-gy;
 // A steep downhill landing can leave almost no horizontal reach.
 // Keep a small offset of .055 model units only where ground limits reach.
 const r=Math.sqrt(Math.max(g===GAIT18?.055**2:.01,(g.leg-.002)**2-drop*drop)),d=Math.hypot(x-hx,z-hz);
 if(d>r){x=hx+(x-hx)*r/d;z=hz+(z-hz)*r/d}
 return [side*clamp(x*side,g.half-g.inner,g.half+g.outer),clamp(z,hz-g.along,hz+g.along)]
}
// Where should paw i land so that the hip path of the coming stance stays closest to it?
// The body keeps its velocity, bends with the measured steering and closes the remaining
// heading error at the real yaw rate. Result: world point of the touchdown in `wait` ticks.
function pawLanding(p,i,wait,from,to){
 const g=gaitOf(p),nx=homeX(g,i),nz=homeZ(g,i),sc=g.sc,rate=g.rate(p.speed)/60;
 const head=n=>{const a=Math.atan2(p.vx,-p.vz)+p.steer*n,err=wrap(a-p.h-p.steer*n);return p.h+p.steer*n+clamp(err,-rate*Math.abs(n),rate*Math.abs(n))};
 const path=n=>{const a=Math.atan2(p.vx,-p.vz)+p.steer*n*.5,k=p.speed*n/60/sc;return [Math.sin(a)*k,-Math.cos(a)*k]};
 const h=head(wait),c=Math.cos(h),s=Math.sin(h),[ox,oz]=path(wait),pts=[];
 for(let k=0;k<=4;k++){
  const n=wait+lerp(from,to,k/4),a=n<wait?h:head(n),ca=Math.cos(a),sa=Math.sin(a),[px,pz]=path(n);
  const wx=px-ox+nx*ca-nz*sa,wz=pz-oz+nx*sa+nz*ca;
  pts.push([wx*c+wz*s,-wx*s+wz*c])
 }
 // Smallest enclosing circle of five points, a few Badoiu-Clarkson steps from the chord centre.
 let x=(pts[0][0]+pts[4][0])/2,z=(pts[0][1]+pts[4][1])/2;
 for(let k=0;k<6;k++){
  let far=pts[0],d=-1;for(const q of pts){const e=Math.hypot(q[0]-x,q[1]-z);if(e>d+1e-9){d=e;far=q}}
  const end=Math.hypot(pts[0][0]-x,pts[0][1]-z);if(d<=end+1e-6)break;
  x+=(far[0]-x)/(k+3);z+=(far[1]-z)/(k+3)
 }
 [x,z]=pawBound(p,i,x,z);
 return [p.x+(ox+x*c-z*s)*sc,p.z+(oz+x*s+z*c)*sc]
}
const swingCurve=u=>(1-Math.cos(PI*u))/2;
function pawPlace(p,foot,x,z,cs,sn){
 const sc=gaitOf(p).sc;foot.x=x;foot.z=z;foot.wx=p.x+(x*cs-z*sn)*sc;foot.wz=p.z+(x*sn+z*cs)*sc
}
function pawYaw(p,n){
 const m=gaitOf(p).rate(p.speed)/60*n,a=p.h+clamp(wrap(Math.atan2(p.vx,-p.vz)-p.h),-m,m);return [Math.cos(a),Math.sin(a)]
}
function pawLocal(p,foot,X,Z,cs,sn){
 const sc=gaitOf(p).sc,dx=(foot.wx-X)/sc,dz=(foot.wz-Z)/sc;return [dx*cs+dz*sn,-dx*sn+dz*cs]
}
// Ground below a planted paw relative to the body, as far as the skin follows it.
// Measured from the shoulder or hip above the paw, which rises and sinks as the body leans.
function pawRise(p,i,y){const g=gaitOf(p),up=hipRise19(p,i);return clamp((y-p.y)/g.sc-up,-g.tilt,g.climb)}
function hipRise19(p,i){const g=gaitOf(p);return -homeZ(g,i)*Math.sin(p.pitch||0)+(i%2?g.hip:-g.hip)*Math.sin(p.roll||0)}
function pawGround(p,i,foot){return Number.isFinite(foot.wy)?pawRise(p,i,foot.wy):0}
// The body follows three quarters of the slope under its feet, on steep ground nearly all of it,
// and comes level again in a jump, on a log and on a lookout. Falling, it meets the slope before the paws do. Across the slope it gives way by half;
// the legs do the rest, bent uphill and stretched downhill. Without it they run out of reach at about 25 degrees.
const aloft21=p=>p.air&&!(p.vy<0&&p.y-deep23(p.x,p.z)<.7);
function leanBody19(p){
 const g=gaitOf(p);
 // An uphill jump can touch down while world vy is still positive.
 // Measure approach relative to terrain. Use the actual slope, not the
 // hanging-paw guard, only for this advance estimate of trunk attitude.
 const jumping=g===GAIT18&&p.air&&!p.perch&&!p.climbing&&!p.trunk&&!logAt(p.x,p.z);
 const gap=jumping?p.y-deep23(p.x,p.z):Infinity;
 const approaching=gap<1.35&&(p.vy<0||(gap<.45&&
   p.y+p.vy/60-deep23(p.x+p.vx/60,p.z+p.vz/60)<gap));
 const sample=(x,z)=>sole23(x,z,!approaching);
 const flat=(!approaching&&aloft21(p))||p.perch||p.climbing||logAt(p.x,p.z),at=z=>sample(p.x-z*g.sc*Math.sin(p.h),p.z+z*g.sc*Math.cos(p.h));
 const rise=flat?0:(at(g.front)-at(g.hind))/((g.hind-g.front)*g.sc),lean=p.pull?.6:!approaching&&aloft21(p)&&!p.perch?clamp(p.vy*.045,-.26,.3):clamp((.75+.2*clamp((Math.abs(rise)-.3)/.3,0,1))*Math.atan(rise),-.62,.62);
 const side=(s,z)=>sample(p.x+(s*Math.cos(p.h)-z*Math.sin(p.h))*g.sc,p.z+(s*Math.sin(p.h)+z*Math.cos(p.h))*g.sc),w=g.half;
 const over21=flat?0:(side(w,g.front)+side(w,g.hind)-side(-w,g.front)-side(-w,g.hind))/(4*w*g.sc),bank=clamp(.5*Math.atan(over21),-.35,.35);
 // Crouch: fully when sneaking (and for the resting fox), growing from 17 to 35 degrees of slope otherwise. Never a jump of the trunk.
 const low=Math.max(p.sneak?g.crouch:0,.9*g.crouch*(p.dip||0),p.rest?g.lie:0,g.crouch*clamp((Math.hypot(rise,over21)-.3)/.4,0,1)),was=p.low??low;
 p.low=was+clamp(low-was,-.15*g.crouch,.15*g.crouch);
 const ease=(now,to)=>{now=(now||0)+clamp((to-(now||0))*.2,-.05,.05);return Math.abs(now)<1e-4?0:now};
 // Set down somewhere new, for instance by loading a game: lie to the slope at once.
 if(p.leanAt===undefined){p.leanAt=p.h;p.pitch=p.slope=lean;p.roll=bank;return}
 // Turning on a slope swaps climb and bank at once. Carry the lean along with the heading, so that only real changes ease in.
 const d=wrap(p.h-(p.leanAt??p.h)),c=Math.cos(d),n=Math.sin(d),up=p.slope||0,over=p.roll||0;p.leanAt=p.h;
 p.slope=ease(up*c+1.5*over*n,lean);p.roll=ease(over*c-up*n/1.5,bank);
 // Gallop: the nose rises while the hind legs push and dips while the fore legs carry. On steep ground the legs need their
 // reach for the slope.
 p.dash=(p.dash||0)+clamp(clamp((p.speed-6)/5,0,1)-(p.dash||0),-.06,.06);
 p.pitch=clamp(p.slope+(p.air||p.perch||p.climbing||logAt(p.x,p.z)?0:g.rock*p.dash*(1-clamp((Math.hypot(rise,over21)-.2)/.25,0,1))*Math.cos(p.phase-.735*TAU)),-.62,.62)
}
function pawPlant(p,foot){foot.stance=true;foot.u=0;foot.wy=logAt(p.x,p.z)?NaN:sole23(foot.wx,foot.wz)}
function planPaws(p){
 level23=p.y;
 const desired=clamp((p.speed-4.7)/2.65,0,1);
 // Out of the gallop two legs give back nearly half a step. No faster than they step anyway, or their clock would run
 // backwards and the paw would be dragged along.
 p.runMix=(p.runMix??desired)+clamp(desired-(p.runMix??desired),p.speed<.05||p.air?-.13:-Math.min(4.9,p.speed/1.12)/55,.13);
 const g=gaitOf(p);
 // Slow means walking: more paws down for longer. The change is tied to the step rate, so the
 // clock of a hind leg slows down at most by half and never runs backwards.
 if(p.speed>=.05){
  const walk=p.walkMix||0,most=Math.min(4.9,p.speed/1.12)/30;
  p.walkMix=walk+clamp(clamp((2.6-p.speed)/.8,0,1)-walk,-most,most)
 }
 const duty=p.duty=g.duty-g.runCut*p.runMix+g.walkDuty*p.walkMix;
 leanBody19(p);
 if(p.perch||p.climbing){p.paws=null;p.bend=p.cut=0;return}
 const cs=Math.cos(p.h),sn=Math.sin(p.h),moving=p.speed>=.05;
 let feet=p.paws;
 if(!feet){
  feet=p.paws=[];
  for(let i=0;i<4;i++){
   const foot=feet[i]={t:pawPhase(p,i),stance:true,off:0,u:0,lift:1};
   pawPlace(p,foot,homeX(g,i),homeZ(g,i),cs,sn);pawPlant(p,foot)
  }
 }
 if(p.air){tuckPaws(p,feet,cs,sn);tiltPaws21(p,feet);return}
 // Remember world positions before this step, including a final settling step.
 if(g===GAIT18)for(const f of feet){f.startX36=f.wx;f.startZ36=f.wz}
 const landing33=feet[0].air!==undefined;
 if(landing33)for(let i=0;i<4;i++){
  // Keep the point the paw came down on, the body has moved on by one tick since.
  const foot=feet[i];foot.air=undefined;foot.catch34=false;foot.t=pawPhase(p,i);pawPlace(p,foot,...pawBound(p,i,...pawLocal(p,foot,p.x,p.z,cs,sn),pawRise(p,i,sole23(foot.wx,foot.wz))),cs,sn);pawPlant(p,foot)
 }
 const heading=moving?Math.atan2(p.vx,-p.vz):p.way;
 const bent=moving&&p.way!==undefined?wrap(heading-p.way):0;
 p.steer=Math.abs(bent)<.09?lerp(p.steer||0,bent,.5):0;
 p.way=heading;
 if(moving){
  // Shorten the step on a tight turn. World displacement and controls are unchanged.
  p.cut=Math.max(Math.min(1,Math.abs(p.turn||0)/.14),(p.cut||0)-.125);
  p.bend=Math.max(clamp((Math.abs(p.turn||0)-.065)/.075,0,1),(p.bend||0)-.125);
  const rate=Math.min(4.9,p.speed/1.12)/60;let extra=rate*g.quick*p.cut,gap=1,hold=0;
  // Bring the next touchdown forward when the carrying legs run out of reach before it.
  for(let i=0;i<4;i++){
   const foot=feet[i],t=pawPhase(p,i);
   if(!foot.stance){gap=Math.min(gap,1-t);continue}
   const clock=(duty-t)/(rate+extra);let n=1;
   while(n<=g.look&&n<clock&&pawReach(p,i,...pawLocal(p,foot,p.x+p.vx*n/60,p.z+p.vz*n/60,...pawYaw(p,n)),pawGround(p,i,foot),g.slack))n++;
   hold=Math.max(hold,n>g.look?1e3:n>=clock?Math.max(n,clock+.5):n-1)
  }
  if(g===GAIT18&&!landing33&&gap<1)hold=hold35(feet,p.h,p.intent35??p.turn,hold);
  if(gap<1&&hold*(rate+extra)<gap)extra=Math.max(extra,Math.min((gap+1e-4)/Math.max(1,hold),g.hurry)-rate);
  p.phase=(p.phase+TAU*extra)%TAU
 }else p.bend=p.cut=0;
 const [cn,sm]=moving?pawYaw(p,1):[cs,sn];
 const pace=Math.min(4.9,Math.max(p.speed,.05)/1.12)/60*(1+g.quick*(p.cut||0));
 for(let i=0;i<4;i++){
  const foot=feet[i],t=pawPhase(p,i);
  let landed=false;
  const [ox,oz]=pawLocal(p,foot,p.x,p.z,cs,sn);
  if(foot.stance){
   // Look one tick ahead, so that a paw leaves the ground before the leg is overstretched.
   if(moving&&(foot.t>t+.3||t>=duty||!pawReach(p,i,...pawLocal(p,foot,p.x+p.vx/60,p.z+p.vz/60,cn,sm),pawGround(p,i,foot),feet.some((q,j)=>j!==i&&q.stance)?0:g.slack)&&!(foot.t>t))){
    foot.stance=false;foot.off=foot.t>t+.3?0:Math.min(foot.t,t);foot.u=0;foot.lift=1
   }else{foot.x=ox;foot.z=oz}
  }else if(moving&&t<foot.t-.3)landed=true;
  if(moving&&!foot.stance){
   foot.pace=clamp(p.speed/2,0,1);
   const wait=landed?0:(1-t)/pace,span=duty/pace;
   let [wx,wz]=pawLanding(p,i,wait,landed?-t/pace:0,landed?span-t/pace:span);
   if(!landed){
    // Zero world speed at lift-off and touchdown, retargeted every tick.
    const u=clamp((t-foot.off)/(1-foot.off),foot.u,1),a=swingCurve(foot.u),b=swingCurve(u),k=a<1?(b-a)/(1-a):1;
    wx=foot.wx+(wx-foot.wx)*k;wz=foot.wz+(wz-foot.wz)*k;foot.u=u
   }
   // A free paw never teleports: limit the world step, most of all just before touchdown.
   // On a drop the swing clock can already be near its end. Protect the
   // landing AND an immediate following plant. Do not freeze the next swing.
   const catch34=g===GAIT18&&(landing33||(foot.catch34&&landed));
   const len=Math.hypot(wx-foot.wx,wz-foot.wz),free=clamp((landed?0:1-foot.u)*4,0,1);
   const k=Math.min(1,(catch34 ? .003 : lerp(g.touch,g.step,free))/(len||1));
   foot.catch34=landing33&&!landed&&g===GAIT18;
   foot.wx+=(wx-foot.wx)*k;foot.wz+=(wz-foot.wz)*k;
   const [x,z]=pawBound(p,i,...pawLocal(p,foot,p.x,p.z,cs,sn),pawRise(p,i,sole23(foot.wx,foot.wz))+(landed?0:g.rise*Math.sin(PI*foot.u)));
   pawPlace(p,foot,x,z,cs,sn);
   if(landed){pawPlant(p,foot)}
  }
  if(foot.stance)foot.catch34=false;
  foot.t=t
 }
 if(g===GAIT18&&!landing33&&moving)transfer35(feet,p.h);
 if(!moving)settlePaws(p,feet,cs,sn);
 tiltPaws21(p,feet,landing33)
}
// In the air the paws travel to the jump pose and reach for the ground before landing. In the last
// ticks they swing back as fast as the body moves on, so that they meet the ground at rest (swing-leg retraction).
function tuckPaws(p,feet,cs,sn){
 const g=gaitOf(p),h=p.y-(logAt(p.x,p.z)?.y??deep23(p.x,p.z));
 const left=p.vy<0?Math.max(1,Math.ceil((p.vy+Math.sqrt(p.vy*p.vy+2*DOWN23*Math.max(0,h)))/DOWN23*60)):99;
 p.bend=p.cut=0;p.steer=0;p.way=undefined;
 for(let i=0;i<4;i++){
  const foot=feet[i],up=Math.min(1,(foot.air??(foot.stance?0:.095*foot.lift*Math.sin(PI*foot.u)/.092))+.2);
  foot.air=p.vy<0?Math.min(up,clamp(h/.45,0,1)):up;foot.stance=false;foot.u=0;
  let x=homeX(g,i),z=g.air[i<2?0:1],k=.2;
  if(left<=4){
   const t=left/60/g.sc,dx=p.vx*t,dz=p.vz*t;
   [x,z]=pawBound(p,i,x+dx*cs+dz*sn,homeZ(g,i)-dx*sn+dz*cs);k=1/left
  }
  pawPlace(p,foot,lerp(foot.x,x,k),lerp(foot.z,z,k),cs,sn)
 }
}
// Standing still: finish the running step, then bring stray paws home, one diagonal at a time.
function settlePaws(p,feet,cs,sn){
 const g=gaitOf(p),home=i=>[homeX(g,i),homeZ(g,i)];
 let busy=feet.some(q=>!q.stance);
 if(!busy)for(const pair of [[0,3],[1,2]]){
  const stray=pair.filter(i=>{const [x,z]=home(i);return Math.hypot(feet[i].x-x,feet[i].z-z)>g.near});
  if(!stray.length)continue;
  for(const i of stray)Object.assign(feet[i],{stance:false,u:0,lift:.55});
  busy=true;break
 }
 for(let i=0;i<4;i++){
  const foot=feet[i];if(foot.stance)continue;
  // Too late in the swing to get home at walking pace: come down here, the next step brings it home.
  let [tx,tz]=home(i);if(Math.hypot(tx-foot.x,tz-foot.z)*g.sc>(1-foot.u)*g.settle*g.step*.4){tx=foot.x;tz=foot.z}
  const u=Math.min(1,foot.u+1/g.settle),a=swingCurve(foot.u),b=swingCurve(u),k=a<1?(b-a)/(1-a):1;
  pawPlace(p,foot,foot.x+(tx-foot.x)*k,foot.z+(tz-foot.z)*k,cs,sn);foot.u=u;
  if(u>=1){pawPlant(p,foot)}
 }
 // Neutral stance is mid-support for one diagonal: starting again needs no jump.
 if(!busy){p.phase=.28*TAU;for(let i=0;i<4;i++)feet[i].t=pawPhase(p,i)}
}

// Slope of the ground under a paw in world directions. At the edge of a step the flatter side counts
// (minmod), so a paw does not tip over a lip.
function pawSlope21(x,z,r=.1){
 const at=sole23(x,z),less=(a,b)=>a*b<=0?0:Math.abs(a)<Math.abs(b)?a:b;
 return [less(sole23(x+r,z)-at,at-sole23(x-r,z))/r,less(sole23(x,z+r)-at,at-sole23(x,z-r))/r]
}
// Paws lie on the ground they stand on. They turn towards it in the swing and are level in a jump.
// Falling, the paws turn to the slope before they touch it, otherwise the sole slips by up to 4 cm on landing.
function tiltPaws21(p,feet,landing=false){
 const level=aloft21(p)||logAt(p.x,p.z),lead=!landing&&gaitOf(p)===GAIT18?lead33(p):0;
 for(const f of feet){
  // A standing paw keeps the slope it came down on, otherwise turning it would drag the sole along.
  if(gaitOf(p)===GAIT18){
   const enabled=!p.air&&!landing&&!level&&!p.trunk&&!p.perch&&!p.climbing;
   release37(f,p.h,lead,!p.air&&!landing&&!level);
   sweep38(f,enabled)
  }
  if(f.stance&&f.flat)continue;
  const [a,b]=level?[0,0]:pawSlope21(f.wx,f.wz).map(v=>clamp(v,-.9,.9)),k=f.stance||f.gx===undefined?1:Math.max(.3,2*f.u-1);
  f.gx=lerp(f.gx||0,a,k);f.gz=lerp(f.gz||0,b,k);f.flat=f.stance
 }
}
// Upward normal of a paw in body directions, not normalised: its height stays 1.
function pawNormal21(p,foot){
 const c=Math.cos(p.h),s=Math.sin(p.h),x=-(foot?.gx||0),z=-(foot?.gz||0);return [x*c+z*s,1,z*c-x*s]
}
// Smallest rotation that takes straight up to the unit normal (a,b,c).
const upright21=(a,b,c)=>(x,y,z)=>{const k=(a*x+c*z)/(1+b);return [x-a*k+a*y,b*y-a*x-c*z,z-c*k+c*y]};
// The mesh points on the lower half of the fox paw, an ellipsoid of .082 x .075 x .135 m in 9 x 6 parts.
const under21=[1,2,3].flatMap(k=>Array.from({length:9},(_,j)=>[.082*Math.sin(k*PI/6)*Math.cos(j*TAU/9),-.075*Math.cos(k*PI/6),.135*Math.sin(k*PI/6)*Math.sin(j*TAU/9)]));
// The fox takes the planned paws as inverse-kinematics targets in body units. mesh() makes metres of them.
function foxPaws19(p){
 const base=p.perch||logAt(p.x,p.z),sc=FOX19.sc;
 return p.paws&&p.paws.map((foot,i)=>{
  const stance=foot.stance&&!p.air,level=base?p.y:p.air?Math.max(p.y,sole23(foot.wx,foot.wz)):stance&&Number.isFinite(foot.wy)?foot.wy:sole23(foot.wx,foot.wz);
  const lift=p.air?Math.max(0,.19*(foot.air??1)-(level-p.y)/sc):stance?0:(FOX19.lift-.06*(p.walkMix||0))*foot.lift*Math.sin(PI*foot.u);
  // The reach counts from the hip, as in pawRise: on a slope the hip has risen or sunk with the body.
  const up=p.air?0:hipRise19(p,i);
  const n=pawNormal21(p,foot),long=Math.hypot(...n),y=.075*long+up+clamp((level-p.y)/sc-up,-FOX19.tilt,FOX19.climb)+lift;
  let clear=0;
  if(!base&&!p.air){
   // On the edge of a step the whole sole counts, not only its centre.
   const c=Math.cos(p.h),s=Math.sin(p.h),turn=upright21(n[0]/long,1/long,n[2]/long);
   for(const q of under21){
    const [a,b,d]=turn(...q),x=foot.x+a,z=foot.z+d;
    clear=Math.max(clear,(sole23(p.x+(x*c-z*s)*sc,p.z+(x*s+z*c)*sc)-p.y)/sc-y-b)
   }
  }
  return {stance,normal:[n[0]/long,1/long,n[2]/long],target:[foot.x,y+Math.min(clear,.2),foot.z]}
 })
}
