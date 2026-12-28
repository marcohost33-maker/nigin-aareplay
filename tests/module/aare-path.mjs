// NIGIN Aareplay R14. Core shared with route13.js. Unit edges, diagonal cost sqrt(2).
// Bit 0 = east; rotate clockwise to north-east (bit 7). Requires an empty rim.
export function createPlanner(width,grid){
 if(!(grid instanceof Uint8Array)||!Number.isInteger(width)||width<3||grid.length<3*width||grid.length%width)throw RangeError('grid');
 const GW=width,GN=grid.length,edges14=grid.slice();
const delta14=[1,GW+1,GW,GW-1,-1,-GW-1,-GW,1-GW];

 for(let i=0;i<GN;i++)if(edges14[i]){
  if(i<GW||i>=GN-GW||i%GW===0||i%GW===GW-1)throw RangeError('rim');
  for(let h=0;h<8;h++)if(edges14[i]>>h&1){
   if(!(edges14[i+delta14[h]]>>((h+4)%8)&1))throw RangeError('asymmetric');
  }
 }
let generation14=0;
const prev14=new Int32Array(GN),g14=new Float64Array(GN),seen14=new Uint32Array(GN),done14=new Uint32Array(GN);
const heap14=new Int32Array(GN),at14=new Int32Array(GN),score14=new Float64Array(GN);

 return function route(start,end){
  for(const i of [start,end])if(!Number.isInteger(i)||i<0||i>=GN)throw RangeError('endpoint');
  if(!edges14[start]||!edges14[end])return [];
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

  const route=[];
  for(let i=end;i!==-1;i=prev[i])route.push(i);
  return route.reverse()
 }
}
