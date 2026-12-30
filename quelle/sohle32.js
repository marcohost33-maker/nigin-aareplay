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

// A sampled swing can end a fraction of a tick before the plant. Reserve
// the swept arc over a half step, from the estimated remaining gait time.
// The simulation's stance, body path and planted foot targets are unchanged.
function swing36(p,i){
 const f=p.paws?.[i];
 if(!f||f.stance||f.catch34||p.rest)return 0;
 const pace=clamp(Math.max(p.speed/2,f.pace||0,f.lift===.55?.55:0),0,1);
 const u=clamp(f.u,0,1);
 const step=p.speed<.05?1/8:clamp((Math.min(4.9,p.speed/1.12)/60)*(1+.5*(p.cut||0))/Math.max(.1,1-(f.off??0)),0,.45);
 const half=Math.min(.5,Math.min(u,1-u)+step*.5);
 // Ground clearance follows actual paw displacement even during deceleration.
 // Smooth, bounded, with zero derivative at the start and end of the blend.
 const travel=Math.hypot(f.wx-(f.startX36??f.wx),f.wz-(f.startZ36??f.wz));
 // Include the arc covered by the outer edge and the approach speed.
 const angular=.105*Math.min(Math.abs(p.turn||0),.2);
 const approach=clamp((u-.72)/.28,0,1)*Math.min(p.speed/60,.035);
 const t=clamp(Math.max(travel+angular,approach)/.034,0,1);
 const moving=.022*t*t*(3-2*t);
 const arc=.052*Math.sin(Math.PI*half)*Math.sqrt(pace);
 return Math.max(clearance35(p,i),arc,moving)
}

// Blend a newly released paw in world coordinates. The stored angle is
// from the previous simulation tick, never from a frame of the renderer.
function release37(f,h,lead,enabled){
 const last=f.heading37;
 plantYaw32(f,h,lead);
 if(enabled&&!f.stance&&!f.catch34&&last!==undefined&&f.u<.36){
  const u=clamp(f.u/.36,0,1),k=u*u*(3-2*u);
  const from=wrap(last-h);
  f.twist32=clamp(from+wrap(f.twist32-from)*k,-Math.PI/4,Math.PI/4)
 }
 // A settling paw can resume with its phase clock paused. Avoid a
 // one-tick snap to the new direction when lead is restored.
 if(enabled&&!f.stance&&!f.catch34&&last!==undefined&&f.u>.85&&f.u===f.prevU38&&!f.paused38){
  const from=wrap(last-h);
  f.twist32=clamp(from+clamp(wrap(f.twist32-from),-.12,.12),-Math.PI/4,Math.PI/4)
 }
 f.paused38=enabled&&!f.stance&&!f.catch34&&f.u>.85&&f.u===f.prevU38;
 f.prevU38=f.u;
 f.heading37=h+f.twist32
}

// Only the synchronous recursive pass may use this mask.
function same37(before,after){
 let mask=0;
 for(let i=0;i<4;i++)if(after[i]===(before?.[i]??0))mask|=1<<i;
 return mask
}

// Draw a bounded offset from the simulated target. Never feed a render
// sample back into gait selection. World metres, fixed 60 Hz simulation.
function ease38(t){
 t=clamp(t,0,1);
 return t*t*t*(10+t*(6*t-15))
}
function sweep38(f,enabled){
 const sx=f.lagX38||0,sz=f.lagZ38||0;
 f.lagX38=f.lagZ38=0;
 if(!enabled||f.stance||f.catch34||f.u>=1||f.startX36===undefined)return;
 const x=f.startX36+sx-f.wx,z=f.startZ36+sz-f.wz,d=x*x+z*z;
 const limit=.006+.284*ease38((f.u-.024)/.145);
 if(d<=limit*limit)return;
 const len=Math.sqrt(d);
 const slack=.108*ease38((.10-len)/.060)*ease38((.36-f.u)/.19);
 const k=Math.min(slack,len-limit)/len;
 f.lagX38=x*k;f.lagZ38=z*k
}
