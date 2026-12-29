// Foot heading belongs to the simulation, never to a render pass. Store the
// world azimuth of the paw’s lateral axis. Prepare turns during the swing.
// Look at most 3.5 simulation ticks ahead, only when the velocity and
// observed turn agree. A planted paw cannot be retargeted by later input.
function lead33(p){
 if(p.air||p.speed<.05||!p.turn)return 0;
 const next=wrap(Math.atan2(p.vx,-p.vz)-p.h);
 return next*p.turn>0?Math.sign(next)*Math.min(Math.abs(next),3.5*Math.abs(p.turn),.525):0
}
function plantYaw32(foot,heading,lead=0){
 const limit=Math.PI/4;
 if(foot.stance){
  const delta=wrap((foot.worldYaw32??(heading+lead))-heading);
  foot.twist32=clamp(delta,-limit,limit);
  foot.worldYaw32=heading+foot.twist32
 }else{
  // Release over the swing, including a short settling step or a jump.
  const u=clamp(foot.u,0,1);
  const v=clamp((u-.5)*2,0,1),aim=lead*v*v*(3-2*v);
  foot.twist32=aim+((foot.twist32||0)-aim)*Math.min(.68,1-u);
  foot.worldYaw32=undefined
 }
}
// Project a world-fixed tangent into the current slope plane. The toe joint
// remains the pivot. Body motion and the planned foot location are unchanged.
function soleFrame32(foot,up,twist){
 if(!twist)return skinFrame(foot,[foot[0]+up[0],foot[1]+1,foot[2]+up[2]]);
 const y=norm(up),lateral=[Math.cos(twist),0,Math.sin(twist)],d=dot(lateral,y);
 const x=norm(lateral.map((v,i)=>v-d*y[i]));
 return {origin:foot,basis:[x,y,cross(x,y)]}
}

// Gently transfer the lower leg's influence to the paw near the contact patch.
// The rest mesh stays unchanged. CPU skinning, support solver and GPU read the
// same weights. All vertices below the cutoff already belong to the sole list.
function soleWeights32(mesh){
 const {v,j,w}=mesh;
 for(let i=0,o=0;i<v.length;i+=3,o+=4){
  if(v[i+1]>=.106)continue;
  let paw=-1;
  for(let k=o;k<o+4;k++)if(j[k]>=6&&j[k]<=15&&j[k]%3===0&&w[k]>0&&(paw<0||w[k]>w[paw]))paw=k;
  if(paw<0)continue;
  const t=clamp((v[i+1]-.036)/.07,0,1),share=t*t*(3-2*t);
  for(let k=o;k<o+4;k++)w[k]=w[k]*share+(k===paw?1-share:0)
 }
}

// R35. Schedules the transfer before the last planted paw reaches its
// yaw limit. All rotations in radians per fixed simulation tick.
function turnBudget35(feet,h,want){
 if(!feet||!want)return want;
 const side=Math.sign(want);
 let safe=Math.abs(want);
 for(const f of feet)if(f.stance&&f.worldYaw32!==undefined){
  const reserve=Math.PI/4+side*wrap(f.worldYaw32-h);
  // A small residual pivot keeps the body turning until transfer.
  safe=Math.min(safe,Math.max(0,reserve)+.033)
 }
 return side*safe
}
function hold35(feet,h,want,hold){
 if(!(Math.abs(want)>.05))return hold;
 let remaining=0;
 for(const f of feet)if(f.stance){
  const twist=wrap((f.worldYaw32??h)-h);
  remaining=Math.max(remaining,(Math.PI/4+Math.sign(want)*twist)/Math.abs(want))
 }
 return Math.min(hold,remaining)
}
function transfer35(feet,h){
 let pick=null,max=Math.PI/4-.025,n=0;
 for(const f of feet)if(f.stance){
  n++;
  if(f.worldYaw32===undefined)continue;
  const angle=Math.abs(wrap(f.worldYaw32-h));
  if(angle>max+1e-6){pick=f;max=angle}
 }
 // Only one release per tick, with a second planted paw. Never change
 // the planted world position. Continue the current swing clock.
 if(n<2||!pick)return false;
 pick.stance=false;pick.off=pick.t;pick.u=.055;pick.lift=1;
 return true
}
function clearance35(p,i){
 const f=p.paws?.[i];
 if(!f||f.stance||f.catch34||p.rest)return 0;
 return .018*Math.sin(Math.PI*clamp(f.u,0,1))*clamp(p.speed/2,0,1)
}
