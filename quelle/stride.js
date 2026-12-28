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
function planPaws(p){
 const desired=clamp((p.speed-4.7)/2.65,0,1);
 p.runMix=(p.runMix??desired)+clamp(desired-(p.runMix??desired),-.13,.13);
 const duty=p.duty=.56-.19*p.runMix;
 if(p.air||p.perch||p.climbing||p.speed<.05){p.paws=null;p.bend=p.cut=0;return}
 // Shorten the step on a tight turn. World displacement and controls are unchanged.
 p.cut=Math.max(Math.min(1,Math.abs(p.turn||0)/.14),(p.cut||0)-.125);
 const extra=.30*p.cut;
 p.phase=(p.phase+TAU/60*Math.min(4.9,p.speed/1.12)*extra)%TAU;
 const angleRate=clamp((Math.abs(p.turn||0)-.065)/.075,0,1);
 p.bend=Math.max(angleRate,(p.bend||0)-.125);
 let cs=Math.cos(p.h),sn=Math.sin(p.h),cycle=Math.min(1.56,Math.max(1.12,p.speed/4.9))/(1+extra);
 let feet=p.paws??(p.paws=[]);
 for(let i=0;i<4;i++){
  const t=pawPhase(p,i),stance=t<duty;
  const f=i<2?-1:1,side=i%2?1:-1,base=.16*side,home=.3*f;
  const half=.5*duty,sw=(t-duty)/(1-duty);
  let stride=half*cycle/sc*(stance?t/half-1:Math.cos(PI*sw));
  let x=base,z=home+stride,prev=feet[i];
  if(stance&&prev?.stance&&t>=prev.t){
   const dx=prev.wx-p.x,dz=prev.wz-p.z;
   let ax=(dx*cs+dz*sn)/sc,az=(-dx*sn+dz*cs)/sc;
   // Release an unreachable plant on abrupt turns. Never pull the body off course.
   x=clamp(ax,base-.158,base+.158);z=clamp(az,home-.28,home+.28)
  }else if(stance){
   // Lead touchdown into a turn by half a support phase, with bounded reach.
   const turn=clamp((p.turn||0)*(half-t)*cycle*60/p.speed,-.26,.26);
   x=base-clamp(home*turn,-.08,.08);z-=Math.abs(turn)*.15
  }else if(!stance&&prev){
   const r=clamp(sw,0,1),blend=(1-r)**2;
   const bx=prev.stance?prev.x-base:prev.bx,bz=prev.stance?prev.z-home-half*cycle/sc:prev.bz;
   x+=bx*blend;z+=bz*blend;
   feet[i]={x,z,t,stance,bx,bz}
  }
  const reverse16=p.vz*cs-p.vx*sn>0&&Math.abs(p.turn||0)>.005;
  if(!stance||!reverse16&&(!prev?.stance||t<prev.t)){
   // While yaw catches up, lead the contact in the actual travel direction.
   // Blend towards the predicted mid-stance hip, with the same reach bounds.
   if(Math.abs(p.turn||0)>.065&&Number.isFinite(p.vx)&&Number.isFinite(p.vz)){
    const dt=(stance?Math.max(0,half-t):half)*cycle/p.speed,angle=clamp(dt*60*p.turn,-.61,.61);
    const a=Math.cos(angle),b=Math.sin(angle),k=clamp((Math.abs(p.turn)-.065)/.07,0,1)*(stance?1:sw*sw*(3-2*sw));
    const fx=(p.vx*cs+p.vz*sn)*dt/sc+base*a-home*b;
    const fz=(p.vz*cs-p.vx*sn)*dt/sc+base*b+home*a;
    x=lerp(x,clamp(fx,base-.158,base+.158),k);
    z=lerp(z,clamp(fz,home-.28,home+.28),k)
   }
  }
  // A rotating hip follows an arc. Project the remaining stance along the current
  // velocity and never turn beyond the actual target heading.
  if(stance&&(!prev?.stance||t<prev.t)&&reverse16&&Number.isFinite(p.vx)&&Number.isFinite(p.vz)){
   const tau=Math.max(0,duty-t)*cycle/p.speed;
   const rem=Math.atan2(p.vx*cs+p.vz*sn,p.vx*sn-p.vz*cs);
   const rot=clamp(rem,-tau*60*Math.abs(p.turn),tau*60*Math.abs(p.turn)),a=Math.cos(rot),b=Math.sin(rot);
   const endX=(p.vx*cs+p.vz*sn)*tau/sc+base*a-home*b;
   const endZ=(p.vz*cs-p.vx*sn)*tau/sc+base*b+home*a;
   const f=.375;
   x=clamp(lerp(base,endX,f),base-.158,base+.158);
   z=clamp(lerp(home,endZ,f),home-.28,home+.28);
  }
  // A reversal just before landing must not teleport a free paw.
  // Project the preceding world point into the new local frame. Limit the
  // swing step without changing fixed contacts or dragging the root.
  if(prev&&(!stance||!prev.stance)){
   const dx=prev.wx-p.x,dz=prev.wz-p.z;
   const ox=(dx*cs+dz*sn)/sc,oz=(-dx*sn+dz*cs)/sc;
   const len=Math.hypot(x-ox,z-oz)*sc;
   if(len>.346){
    x=clamp(lerp(ox,x,.346/len),base-.158,base+.158);
    z=clamp(lerp(oz,z,.346/len),home-.28,home+.28)
   }
   if(!stance){
    Object.assign(feet[i],{x,z,wx:p.x+(x*cs-z*sn)*sc,wz:p.z+(x*sn+z*cs)*sc});
    continue
   }
  }
  feet[i]={x,z,t,stance,bx:0,bz:0,wx:p.x+(x*cs-z*sn)*sc,wz:p.z+(x*sn+z*cs)*sc}
 }
}
