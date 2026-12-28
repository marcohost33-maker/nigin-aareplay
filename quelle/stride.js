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
function pawPhase(p,i){
 const offsets=[0,.5,.5,0],run=[0,.405,.49,-.085];
 return (1+p.phase/TAU+lerp(offsets[i],run[i],p.runMix||0))%1
}
function catRate14(speed){return clamp(14.7-speed,6,9)}
// One source of truth for planner, skin and support solver: does this paw carry?
function pawStands(p,i){
 return !p.air&&(p.paws?p.paws[i].stance:p.speed<.05||pawPhase(p,i)<(p.duty??.56))
}
// Hip-relative comfort zone of a planted paw, in body units. The two-link leg spans
// .46; a paw that would leave the zone is lifted instead of being dragged along.
const GAIT18={quick:.5,inner:.158,outer:.235,along:.28,leg:.452,step:.346,touch:.05,hurry:.1,look:6,slack:.03,settle:8};
function pawReach(p,i,x,z,gy=0,slack=0){
 const side=i%2?1:-1,f=i<2?-1:1,out=(x-.16*side)*side,lon=z-.3*f;
 const drop=.35-(p.sneak?.075:0)-gy;
 return out<=GAIT18.outer+slack&&out>=-GAIT18.inner-slack&&Math.abs(lon)<=GAIT18.along+slack&&Math.hypot(x-.145*side,lon,drop)<=GAIT18.leg+slack*.1
}
function pawBound(p,i,x,z,gy=0){
 const side=i%2?1:-1,f=i<2?-1:1,hx=.145*side,hz=.3*f,drop=.35-(p.sneak?.075:0)-gy;
 const r=Math.sqrt(Math.max(.01,(GAIT18.leg-.002)**2-drop*drop)),d=Math.hypot(x-hx,z-hz);
 if(d>r){x=hx+(x-hx)*r/d;z=hz+(z-hz)*r/d}
 return [side*clamp(x*side,.16-GAIT18.inner,.16+GAIT18.outer),clamp(z,hz-GAIT18.along,hz+GAIT18.along)]
}
// Where should paw i land so that the hip path of the coming stance stays closest to it?
// The body keeps its velocity, bends with the measured steering and closes the remaining
// heading error at the real yaw rate. Result: world point of the touchdown in `wait` ticks.
function pawLanding(p,i,wait,from,to){
 const side=i%2?1:-1,f=i<2?-1:1,nx=.16*side,nz=.3*f,sc=1.63,rate=catRate14(p.speed)/60;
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
 foot.x=x;foot.z=z;foot.wx=p.x+(x*cs-z*sn)*1.63;foot.wz=p.z+(x*sn+z*cs)*1.63
}
function pawYaw(p,n){
 const m=catRate14(p.speed)/60*n,a=p.h+clamp(wrap(Math.atan2(p.vx,-p.vz)-p.h),-m,m);return [Math.cos(a),Math.sin(a)]
}
function pawLocal(foot,X,Z,cs,sn){
 const dx=(foot.wx-X)/1.63,dz=(foot.wz-Z)/1.63;return [dx*cs+dz*sn,-dx*sn+dz*cs]
}
// Ground below a planted paw relative to the body, as far as the skin follows it.
function pawGround(p,foot){return Number.isFinite(foot.wy)?clamp((foot.wy-p.y)/1.63,-.055,.055):0}
function pawPlant(p,foot){foot.stance=true;foot.u=0;foot.wy=logAt(p.x,p.z)?NaN:floorAt(foot.wx,foot.wz)}
function planPaws(p){
 const desired=clamp((p.speed-4.7)/2.65,0,1);
 p.runMix=(p.runMix??desired)+clamp(desired-(p.runMix??desired),-.13,.13);
 const duty=p.duty=.56-.19*p.runMix;
 if(p.perch||p.climbing){p.paws=null;p.bend=p.cut=0;return}
 const cs=Math.cos(p.h),sn=Math.sin(p.h),sc=1.63,moving=p.speed>=.05;
 let feet=p.paws;
 if(!feet){
  feet=p.paws=[];
  for(let i=0;i<4;i++){
   const foot=feet[i]={t:pawPhase(p,i),stance:true,off:0,u:0,lift:1};
   pawPlace(p,foot,.16*(i%2?1:-1),.3*(i<2?-1:1),cs,sn);pawPlant(p,foot)
  }
 }
 if(p.air){tuckPaws(p,feet,cs,sn);return}
 if(feet[0].air!==undefined)for(let i=0;i<4;i++){
  const foot=feet[i];foot.air=undefined;foot.t=pawPhase(p,i);pawPlace(p,foot,foot.x,foot.z,cs,sn);pawPlant(p,foot)
 }
 const heading=moving?Math.atan2(p.vx,-p.vz):p.way;
 const bent=moving&&p.way!==undefined?wrap(heading-p.way):0;
 p.steer=Math.abs(bent)<.09?lerp(p.steer||0,bent,.5):0;
 p.way=heading;
 if(moving){
  // Shorten the step on a tight turn. World displacement and controls are unchanged.
  p.cut=Math.max(Math.min(1,Math.abs(p.turn||0)/.14),(p.cut||0)-.125);
  p.bend=Math.max(clamp((Math.abs(p.turn||0)-.065)/.075,0,1),(p.bend||0)-.125);
  const rate=Math.min(4.9,p.speed/1.12)/60;let extra=rate*GAIT18.quick*p.cut,gap=1,hold=0;
  // Bring the next touchdown forward when the carrying legs run out of reach before it.
  for(let i=0;i<4;i++){
   const foot=feet[i],t=pawPhase(p,i);
   if(!foot.stance){gap=Math.min(gap,1-t);continue}
   const clock=(duty-t)/(rate+extra);let n=1;
   while(n<=GAIT18.look&&n<clock&&pawReach(p,i,...pawLocal(foot,p.x+p.vx*n/60,p.z+p.vz*n/60,...pawYaw(p,n)),pawGround(p,foot),GAIT18.slack))n++;
   hold=Math.max(hold,n>GAIT18.look?1e3:n>=clock?Math.max(n,clock+.5):n-1)
  }
  if(gap<1&&hold*(rate+extra)<gap)extra=Math.max(extra,Math.min((gap+1e-4)/Math.max(1,hold),GAIT18.hurry)-rate);
  p.phase=(p.phase+TAU*extra)%TAU
 }else p.bend=p.cut=0;
 const [cn,sm]=moving?pawYaw(p,1):[cs,sn];
 const pace=Math.min(4.9,Math.max(p.speed,.05)/1.12)/60*(1+GAIT18.quick*(p.cut||0));
 for(let i=0;i<4;i++){
  const foot=feet[i],t=pawPhase(p,i);
  let landed=false;
  const [ox,oz]=pawLocal(foot,p.x,p.z,cs,sn);
  if(foot.stance){
   // Look one tick ahead, so that a paw leaves the ground before the leg is overstretched.
   if(moving&&(foot.t>t+.3||t>=duty||!pawReach(p,i,...pawLocal(foot,p.x+p.vx/60,p.z+p.vz/60,cn,sm),pawGround(p,foot),feet.some((q,j)=>j!==i&&q.stance)?0:GAIT18.slack)&&!(foot.t>t))){
    foot.stance=false;foot.off=foot.t>t+.3?0:Math.min(foot.t,t);foot.u=0;foot.lift=1
   }else{foot.x=ox;foot.z=oz}
  }else if(moving&&t<foot.t-.3)landed=true;
  if(moving&&!foot.stance){
   const wait=landed?0:(1-t)/pace,span=duty/pace;
   let [wx,wz]=pawLanding(p,i,wait,landed?-t/pace:0,landed?span-t/pace:span);
   if(!landed){
    // Zero world speed at lift-off and touchdown, retargeted every tick.
    const u=clamp((t-foot.off)/(1-foot.off),foot.u,1),a=swingCurve(foot.u),b=swingCurve(u),k=a<1?(b-a)/(1-a):1;
    wx=foot.wx+(wx-foot.wx)*k;wz=foot.wz+(wz-foot.wz)*k;foot.u=u
   }
   // A free paw never teleports: limit the world step, most of all just before touchdown.
   const len=Math.hypot(wx-foot.wx,wz-foot.wz),free=clamp((landed?0:1-foot.u)*4,0,1),k=Math.min(1,lerp(GAIT18.touch,GAIT18.step,free)/(len||1));
   foot.wx+=(wx-foot.wx)*k;foot.wz+=(wz-foot.wz)*k;
   const [x,z]=pawBound(p,i,...pawLocal(foot,p.x,p.z,cs,sn),clamp((floorAt(foot.wx,foot.wz)-p.y)/1.63,-.055,.055)+(landed?0:.04*Math.sin(PI*foot.u)));
   pawPlace(p,foot,x,z,cs,sn);
   if(landed){pawPlant(p,foot)}
  }
  foot.t=t
 }
 if(!moving)settlePaws(p,feet,cs,sn)
}
// In the air the paws travel to the jump pose and reach for the ground before landing.
function tuckPaws(p,feet,cs,sn){
 const h=p.y-(logAt(p.x,p.z)?.y??floorAt(p.x,p.z));
 p.bend=p.cut=0;p.steer=0;p.way=undefined;
 for(let i=0;i<4;i++){
  const foot=feet[i],f=i<2?-1:1,up=Math.min(1,(foot.air??(foot.stance?0:.095*foot.lift*Math.sin(PI*foot.u)/.092))+.2);
  foot.air=p.vy<0?Math.min(up,clamp(h/.45,0,1)):up;foot.stance=false;foot.u=0;
  pawPlace(p,foot,lerp(foot.x,.16*(i%2?1:-1),.2),lerp(foot.z,.387*f,.2),cs,sn)
 }
}
// Standing still: finish the running step, then bring stray paws home, one diagonal at a time.
function settlePaws(p,feet,cs,sn){
 const home=i=>[.16*(i%2?1:-1),.3*(i<2?-1:1)];
 let busy=feet.some(q=>!q.stance);
 if(!busy)for(const pair of [[0,3],[1,2]]){
  const stray=pair.filter(i=>{const [x,z]=home(i);return Math.hypot(feet[i].x-x,feet[i].z-z)>.03});
  if(!stray.length)continue;
  for(const i of stray)Object.assign(feet[i],{stance:false,u:0,lift:.55});
  busy=true;break
 }
 for(let i=0;i<4;i++){
  const foot=feet[i];if(foot.stance)continue;
  const [tx,tz]=home(i),u=Math.min(1,foot.u+1/GAIT18.settle),a=swingCurve(foot.u),b=swingCurve(u),k=a<1?(b-a)/(1-a):1;
  pawPlace(p,foot,foot.x+(tx-foot.x)*k,foot.z+(tz-foot.z)*k,cs,sn);foot.u=u;
  if(u>=1){pawPlant(p,foot)}
 }
 // Neutral stance is mid-support for one diagonal: starting again needs no jump.
 if(!busy){p.phase=.28*TAU;for(let i=0;i<4;i++)feet[i].t=pawPhase(p,i)}
}
