 // One immutable index list per rig. Merge identical rest vertices only inside
 // the same rigid part. Keep independent normals and colours on all seams.
 const topology=[], pawSlots=[];
 let slots=0;
 for(const part of parts){
  const seen=new Map(),v=part.baked,distinct=[];
  const start=slots;
  for(let i=0;i<v.length;i+=9){
   const tuple=v.slice(i,i+9),key=new Uint32Array(tuple.buffer).join(',');
   if(!seen.has(key)){seen.set(key,slots++);distinct.push(...tuple)}
   topology.push(seen.get(key))
  }
  part.unique=new Float64Array(distinct);
  if(part.id.startsWith('paw'))pawSlots.push([start,slots])
 }
 for(const [n,s] of [[9,12],[9,12],[9,12],[9,12],[13,16]]){
  for(let i=0;i<n-1;i++)for(let j=0;j<s;j++){
   const a=slots+i*s+j,b=slots+i*s+(j+1)%s;
   topology.push(a,b,b+s,a,b+s,a+s)
  }
  slots+=n*s;
  // Keep caps flat shaded.
  for(let j=0;j<6*s;j++)topology.push(slots++)
 }
 if(slots>=65536||topology.length!==count)throw Error('FOX_TOPOLOGY');
 const indices=new Uint16Array(topology),small=new Float32Array(slots*9);
