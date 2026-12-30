// Indices remain resident across frames. The two layouts use different offsets.
let indexBuffer=null,foxBuffer=null,markers=0,meshEnd=0;
function atlas(actor,first){
 const ids=Array.from(actor);
 for(let i=0;i<48;i++)ids.push(first++);
 for(let n=0;n<208;n++,first+=14)
  for(let j=0;j<12;j++)ids.push(first,first+j+1,first+j+2);
 if(first>=65536)throw Error('AP_INDEX_LIMIT');
 return new Uint16Array(ids)
}
const atlasCache=[];
function layout(gpu=false){
 const slot=gpu?2:+isCat,base=gpu?0:isCat?catBase:r95FoxRig.slots,indices=gpu?none9:isCat?cat.f:r95FoxRig.indices;
 const ids=atlasCache[slot]??=atlas(indices,base);
 const length=indices.length+(markers?48+36*markers:0);
 if(meshEnd!==base+(markers?48+14*markers:0)||markers>208)throw Error('AP_INDEX_RANGE');
 return {ids,length}
}
function draw(ch){
 const {ids,length}=layout(!!current9);
 let buffer=current9?markBuffer:isCat?indexBuffer:foxBuffer;
 if(!buffer){
  buffer=gl.createBuffer();if(!buffer)throw Error('AP_INDEX_ALLOCATION');
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ids,gl.STATIC_DRAW);
  if(current9)markBuffer=buffer;else if(isCat)indexBuffer=buffer;else foxBuffer=buffer
 }else gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
 if(length){gl.drawElements(gl.TRIANGLES,length,gl.UNSIGNED_SHORT,0);drawCount++}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
 const rest=ch.length/9-meshEnd;
 if(rest>0){gl.drawArrays(gl.TRIANGLES,meshEnd,rest);drawCount++}
 paintSkin9()
}
const soleLists=[[],[],[],[]];
for(let i=0;i<cat.v.length/3;i++){
 if(cat.v[i*3+1]>.036)continue;
 for(let j=i*4;j<i*4+4;j++){
  let leg=(cat.j[j]-6)/3;
  if(Number.isInteger(leg)&&leg>=0&&leg<4&&cat.w[j]>.45)soleLists[leg].push(i*9)
 }
}
// Only reuse support samples for soles rigidly bound to one foot.
const rigid37=soleLists.map((ids,i)=>ids.length>0&&ids.every(o=>{
 const j=o/9*4;
 let hits=0;
 for(let k=j;k<j+4;k++)if(cat.w[k]!==0){
  if(cat.w[k]!==1||cat.j[k]!==6+3*i)return false;
  hits++
 }
 return hits===1
}));
const contactReport={shift:0,mins:[],stance:[],raw:[]};
// Solve only the support vertices before committing a full skin. Match the two
// float32 roundings in skinApply and in the final world-space output.
function supportCat(p,refitted,mats,cs,sn,cp,sp,reuse37=0){
 const vtx=cat.v, w=cat.w, joints=cat.j;
 const elevated=p.perch||logAt(p.x,p.z);
 const values=contactReport.raw,stance=contactReport.stance;
 let min=Infinity,high=-Infinity;
 for(let i=0;i<4;i++){
  stance[i]=pawStands(p,i);
  // A local re-solve cannot change a different rigid paw. World space,
  // surface and orientation are identical within this draw call.
  if(rigid37[i]&&(reuse37&(1<<i))){
   if(stance[i]){min=Math.min(min,values[i]);high=Math.max(high,values[i])}
   continue
  }
  let v=Infinity;
  // A reach guard for hanging paws is not a collision surface.
  const guard=!p.trailSupport;
  for(let o of soleLists[i]){
   const i=o/3,j=o/9*4,x=vtx[i],y=vtx[i+1],z=vtx[i+2];
   let ax=0,ay=0,az=0;
   for(let k=j;k<j+4;k++){
    if(!w[k])continue;
    const r=mats[joints[k]];
    ax+=w[k]*(r[0]*x+r[1]*y+r[2]*z+r[3]);
    ay+=w[k]*(r[4]*x+r[5]*y+r[6]*z+r[7]);
    az+=w[k]*(r[8]*x+r[9]*y+r[10]*z+r[11])
   }
   const X=Math.fround(ax)*sc,Y=(Math.fround(ay)-.43)*sc,Z=Math.fround(az)*sc,lz=Y*sp+Z*cp;
   const level=elevated?p.y:sole23(Math.fround(p.x+X*cs-lz*sn),Math.fround(p.z+X*sn+lz*cs),guard);
   v=Math.min(v,Math.fround(p.y+.43*sc+Y*cp-Z*sp)-level)
  }
  values[i]=v;
  if(stance[i]){min=Math.min(min,v);high=Math.max(high,v)}
 }
 // A paw spanning the lip may need a higher target than its centre.
 // Re-solve the four two-link chains at most once, then centre residual drift.
 if(!refitted){
  contactReport.spread=Number.isFinite(min)?high-min:0;
  // On level ground a sole reads -.0195 here and the shift below makes up for it. Bring every low paw at least
  // there, even if it is the only one down, but never up to one that hangs out of reach.
  contactReport.refit=p.trailSupport&&(high-min>.0055||min<-.025);
  if(contactReport.refit){const aim=Math.max(-.0195,Math.min(high,.022)-.0015);return values.map((y,i)=>stance[i]?clamp(aim-y,0,.32):0)}
 }
 let delta=Number.isFinite(min)?clamp(.001-min,-.028,p.trailSupport?.068:.058):0;
 // All paws can be swinging during gallop even while the simulated body is
 // grounded. A flat sole lies .0205 m above the ground it stands on in this pose: keep that
 // height, so that the body does not drop and hop once per bound. Never alter a jump or ladder pose.
 if(!Number.isFinite(min)&&p.trailSupport)delta=clamp(.001-Math.min(values[0],values[1],values[2],values[3]),.0205,.028);
 contactReport.shift=delta;
 for(let i=0;i<4;i++)contactReport.mins[i]=values[i]+delta;

}
