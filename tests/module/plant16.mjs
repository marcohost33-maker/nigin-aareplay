// A displacement in rig space for a reversing character, before the swing-distance guard.
// Return null for the normal controller. Y points up, local forward is negative Z.
export function reverseTouchdown({vx,vz,heading,delta,dt,base,home,scale=1.63}){
 if(![vx,vz,heading,delta,dt,base,home,scale].every(Number.isFinite)||
   scale<=0||dt<0||dt>10||Math.abs(delta)>Math.PI)throw RangeError('units');
 const c=Math.cos(heading),s=Math.sin(heading);
 const x=vx*c+vz*s,z=vz*c-vx*s;
 if(![x,z].every(Number.isFinite))throw RangeError('velocity');
 if(z<=0||Math.abs(delta)<=.005)return null;
 const bound=(v,m)=>Math.max(-m,Math.min(v,m));
 const angle=Math.abs(x)<=Number.EPSILON*z?Math.sign(delta)*Math.PI:Math.atan2(x,-z);
 const rot=bound(angle,60*dt*Math.abs(delta)),a=Math.cos(rot),b=Math.sin(rot);
 const dx=x*dt/scale+base*a-home*b-base,dz=z*dt/scale+base*b+home*a-home;
 if(![dx,dz].every(Number.isFinite))throw RangeError('projection');
 return [base+bound(.375*dx,.158),home+bound(.375*dz,.28)]
}
