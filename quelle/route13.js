// Coarse world search, fine-grained local routes near the original six signs.
const GW=397,GH=377,GN=GW*GH,edges14=new Uint8Array(GN);
{
 const runs=/*EDGE14*/;
 let pos=0;
 for(let j=0;j<runs.length;j+=2){edges14.fill(runs[j+1],pos,pos+runs[j]);pos+=runs[j]}
}
const cell13=i=>({x:(i%GW)*2-396,z:Math.floor(i/GW)*2-376});
const node13=i=>edges14[i]!==0;
const delta14=[1,GW+1,GW,GW-1,-1,-GW-1,-GW,1-GW];
const logBoxes14=apLogs.map(t=>({x:t.x,z:t.z,w:1.98,h:.64}));
function visible13(a,b,slack=.17){
 // Swept segment against each expanded log, including grazing corners.
 for(const box of logBoxes14)if(cutsBox(a,b,box)){
  const physical={...box,w:1.87,h:.53};
  if(!insideBox(a,box)&&!insideBox(b,box)||cutsBox(a,b,physical)&&!insideBox(a,physical))return false
 }
 const n=Math.ceil(dist(a,b)/.16);
 if(!n)return valid(b.x,b.z);
 for(let i=1;i<=n;i++){
  const x=lerp(a.x,b.x,i/n),z=lerp(a.z,b.z,i/n),pad=Math.min(slack,i*.04,(n-i)*.04);
  if(!valid(x,z,pad)||logAt(x,z)&&!logAt(a.x,a.z))return false
 }
 return true
}
function anchor13(p){
 let best=-1,d=8;
 const x=Math.round((p.x+396)/2),z=Math.round((p.z+376)/2);
 for(let a=Math.max(0,x-3);a<=Math.min(GW-1,x+3);a++)for(let b=Math.max(0,z-3);b<=Math.min(GH-1,z+3);b++){
  const i=b*GW+a,q=cell13(i),m=dist(p,q);
  if(m<d&&node13(i)&&visible13(p,q,.08)){best=i;d=m}
 }
 return best
}
// One shared workspace. Each search has its own generation, even after a reset.
let generation14=0;
const prev14=new Int32Array(GN),g14=new Float64Array(GN),seen14=new Uint32Array(GN),done14=new Uint32Array(GN);
const heap14=new Int32Array(GN),at14=new Int32Array(GN),score14=new Float64Array(GN);
/*LINK15*/
let lastPlan13;
function pathTo(a,b){
 if(lastPlan13&&a.x===lastPlan13.x&&a.z===lastPlan13.z&&b?.x===lastPlan13.bx&&b?.z===lastPlan13.bz)return lastPlan13.path.map(p=>({...p}));
 const path=search13(a,b);
 if(path.length)lastPlan13={x:a.x,z:a.z,bx:b.x,bz:b.z,path:path.map(p=>({...p}))};
 return path
}
function search13(a,b){
 if(!b||!valid(a.x,a.z)||!valid(b.x,b.z))return [];
 if([a,b].every(p=>p.z>=72&&p.z<=151&&p.x>=-79&&p.x<=-51)){
  const route=localPath13(a,b);if(route.length)return route
 }
 if(visible13(a,b))return [{x:b.x,z:b.z}];
 const from=connect15(a),to=connect15(b);if(!from||!to)return [];
 const start=from.id,end=to.id;
 const prev=prev14,cost=g14;
 if(++generation14>0xffffffff){seen14.fill(0);done14.fill(0);generation14=1}
 const gen=generation14,hx=end%GW,hz=(end/GW)|0;
 let count=0;
 function push(i){
  const u=Math.abs(i%GW-hx),v=Math.abs((i/GW|0)-hz);
  const val=cost[i]+Math.max(u,v)+(Math.SQRT2-1)*Math.min(u,v);
  let k=seen14[i]===gen?at14[i]:count++;
  seen14[i]=gen;score14[i]=val;
  while(k){
   const parent=(k-1)>>1,peer=heap14[parent];
   if(score14[peer]<=val)break;
   heap14[k]=peer;at14[peer]=k;k=parent
  }
  heap14[k]=i;at14[i]=k
 }
 function pop(){
  const i=heap14[0],last=heap14[--count];
  let k=0,t;
  while((t=2*k+1)<count){
   if(t+1<count&&score14[heap14[t+1]]<score14[heap14[t]])t++;
   if(score14[heap14[t]]>=score14[last])break;
   heap14[k]=heap14[t];at14[heap14[k]]=k;k=t
  }
  heap14[k]=last;at14[last]=k;return i
 }
 cost[start]=0;prev[start]=-1;push(start);
 while(count){
  const i=pop();done14[i]=gen;if(i===end)break;
  let bits=edges14[i];
  for(let k=0;bits;k++,bits>>=1)if(bits&1){
   const j=i+delta14[k],d=cost[i]+(k&1?Math.SQRT2:1);
   if(done14[j]===gen||seen14[j]===gen&&d>=cost[j])continue;
   prev[j]=i;cost[j]=d;push(j)
  }
 }
 if(done14[end]!==gen)return [];
 const path=[{x:b.x,z:b.z},...to.via];for(let i=end;i!==-1;i=prev[i])path.push(cell13(i));
 path.push(...from.via.reverse());
 const out=[];let p=a;
 for(let j=path.length-1;j>=0;){
  let k=j;
  // Try long chords first. Binary refinement is conservative on non-convex obstacles.
  let lo=Math.max(j-44,0),hi=j;
  if(visible13(p,path[lo]))k=lo;
  else{
   while(hi-lo>1){const mid=(hi+lo)>>1;if(visible13(p,path[mid]))hi=mid;else lo=mid}
   k=hi
  }
  if(!visible13(p,path[k],.06))return [];
  out.push(path[k]);p=path[k];j=k-1
 }
 return out
}
// On a lookout the ray starts at height `y` and climbs by `rise` per metre: above the deck it is free.
function camHit13(x,z,dx,dz,reach,over=null,y=0,rise=0){
 const hit=m=>blocked13(x+dx*m,z+dz*m,.08,over&&y+rise*m>(over.eye??over.y)+.3?over:null);
 let l=0,h=reach;
 for(let d=.12;d<=reach+.12;d+=.24){
  const m=Math.min(d,reach);
  if(hit(m)){
   h=m;for(let n=0;n<6;n++){const t=(l+h)/2;if(hit(t))h=t;else l=t}
   return Math.max(.25,l-.06)
  }
  l=m
 }
 return reach
}
