// What carries a body besides the ground. Heights come from the same list the picture is built from.
const none23=-1e9,grid23=new Map(),key23=(x,z)=>Math.floor(x/8)+200*Math.floor(z/8);
for(const t of tops23){
 const r=(t.r||Math.hypot(t.a,t.b))+1;
 for(let i=Math.floor((t.x-r)/8);i<=Math.floor((t.x+r)/8);i++)for(let j=Math.floor((t.z-r)/8);j<=Math.floor((t.z+r)/8);j++){
  const k=i+200*j;if(!grid23.has(k))grid23.set(k,[]);grid23.get(k).push(t)
 }
}
// Height of one thing at a point. Boulders fall off towards their rim, everything else is a board.
function heightOn23(t,x,z,pad=0){
 const dx=x-t.x,dz=z-t.z;
 if(t.r){
  const q=(Math.hypot(dx,dz)-pad*.6)/t.r;if(q>1)return none23;
  const k=clamp((q-.68)/.32,0,1);return t.y-t.h*.6*k*k
 }
 return Math.abs(dx*t.c+dz*t.s)<=t.a+pad&&Math.abs(dz*t.c-dx*t.s)<=t.b+pad?t.y:none23
}
const near23=(x,z)=>grid23.get(key23(x,z));
// The thing below a body whose feet are at height y. `pad` lets the middle of the body stand a little over the edge.
function under23(x,z,y,pad=.22){
 const list=near23(x,z);if(!list)return null;
 let best=null,high=none23;
 for(const t of list){const h=heightOn23(t,x,z,pad);if(h>high&&h<=y+.03){high=h;best=t}}
 return best&&{top:best,y:high}
}
// The lowest thing in the way of a body at height y, up to `step` is simply walked over.
function wall23(x,z,y,step=.3,pad=.22){
 const list=near23(x,z);if(!list)return null;
 let best=null,low=1e9;
 for(const t of list){const h=heightOn23(t,x,z,pad);if(h>y+step&&t.lo<y+1&&h<low){low=h;best=t}}
 return best&&{top:best,y:low}
}
// Ground plan for routes, dogs and saved places: is a thing standing here?
function prop23(x,z,pad=0){
 const list=near23(x,z);if(!list)return false;
 const y=floorAt(x,z);
 for(const t of list)if(t.lo<y+1.1&&heightOn23(t,x,z,.3+pad)>y+.18)return true;
 return false
}
// The surface under a paw, seen from an animal that stands at height level23. Things above it do not count,
// and where a board ends the paw hangs just below it instead of reaching for the ground far down.
let level23=0;
function sole23(x,z,guard=true){
 const h=floorAt(x,z),list=near23(x,z);if(!list)return h;
 let high=h;for(const t of list){const y=heightOn23(t,x,z,.03);if(y>high&&y<=level23+.42)high=y}
 return guard&&high<level23-.75?level23-.13:high
}
// The same without the hanging paw: how far down is it really?
function deep23(x,z){
 let high=floorAt(x,z);const list=near23(x,z);if(list)for(const t of list){const y=heightOn23(t,x,z,.1);if(y>high&&y<=level23+.42)high=y}
 return high
}
function free23(x,z){
 if(valid(x,z)&&!logAt(x,z))return {x,z};
 for(let r=.4;r<6;r+=.4)for(let k=0;k<16;k++){const X=x+r*Math.cos(k*TAU/16),Z=z+r*Math.sin(k*TAU/16);if(valid(X,Z,.1)&&!logAt(X,Z))return {x:X,z:Z}}
 return null
}
// Take the links of the coarse route net that would now run through a thing. Called once, after the net is unpacked.
function clearNet23(){
 for(const t of tops23.concat(places23.baum.map(([x,z])=>({x,z,r:.83,lo:-1e9})))){
  if(t.lo>floorAt(t.x,t.z)+1.1)continue;
  const r=Math.ceil(((t.r||Math.hypot(t.a,t.b))+2.6)/2),ci=Math.round((t.x+396)/2),cj=Math.round((t.z+376)/2);
  for(let j=Math.max(0,cj-r);j<=Math.min(GH-1,cj+r);j++)for(let i=Math.max(0,ci-r);i<=Math.min(GW-1,ci+r);i++){
   const n=j*GW+i;if(!edges14[n])continue;
   const a=cell13(n);
   for(let k=0;k<8;k++)if(edges14[n]&1<<k){
    const m=n+delta14[k],b=cell13(m);let shut=false;
    for(let u=0;u<=1&&!shut;u+=1/16){const x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u);shut=t.lo<-1e8?Math.hypot(x-t.x,z-t.z)<t.r+.06:prop23(x,z,.06)}
    if(shut){edges14[n]&=~(1<<k);edges14[m]&=~(1<<(k+4)%8)}
   }
  }
 }
}
// Ground under the body for its contact shadow.
function shade23(p){level23=p.y;return deep23(p.x,p.z)}
