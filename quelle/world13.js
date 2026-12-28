// Coordinates x east, z south. Each bucket contains every object intersecting it.
const limits13={x:395,z:375},obstacles=apWood.concat(apTrees),grid13=new Map(),walls13=[];
function bucket13(x,z){return Math.floor(x/12)+100*Math.floor(z/12)}
function add13(x,z,w,h,circle=false){
 const o={x,z,w,h,circle};walls13.push(o);
 for(let j=Math.floor((z-h-2)/12);j<=Math.floor((z+h+2)/12);j++)for(let i=Math.floor((x-w-2)/12);i<=Math.floor((x+w+2)/12);i++){
  const k=i+j*100;if(!grid13.has(k))grid13.set(k,[]);grid13.get(k).push(o)
 }
 return o
}
for(const b of solids)add13(b.x,b.z,b.w*.5+.7,b.d*.5+.7);
for(const b of XA31.obstacles)add13(b.x,b.z,b.w*.5+.49,b.d*.5+.49);
for(const [i,t] of r94bTrees.entries())add13(t.x,t.z,.78,.78,true).lookout=climbs23[i];
for(const [i,t] of apWood.entries())add13(t.x,t.z,.83,.83,true).lookout=climbs23[r94bTrees.length+i];
for(const t of apTrees){add13(t.x,t.z,1.03,1.03,true).lookout=t;add13(t.x,t.z+.825,1.6,1.305).lookout=t}
add13(-50,32,60.1,11.1);
for(let i=0;i<5;i++)for(let k of [-1,1])add13(-102+25*i,32+k*15,2.6,4);
for(const [x,z,w,h] of [[178,-257,16.1,9.6],[178,-225,14.1,8.1]])add13(x,z,w,h);
// `over` names a lookout whose trunk and deck lie below the tested point.
function blocked13(x,z,pad=0,over=null){
 const list=grid13.get(bucket13(x,z));if(!list)return false;
 for(const b of list){
  if(over&&b.lookout===over)continue;
  let u=Math.abs(x-b.x),v=Math.abs(z-b.z);
  if(u<b.w+pad&&v<b.h+pad&&(!b.circle||u*u+v*v<(b.w+pad)**2))return true
 }
 return false
}
const valid=(x,z,pad=0)=>open23(x,z,pad)&&!prop23(x,z,pad);
function open23(x,z,pad=0){
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>395-pad||Math.abs(z)>375-pad)return false;
 const b=spanAt13(x,z,.42+pad);
 if(b&&x>b.a-.04&&x<b.b+.04)return Math.abs(z-b.z)<=2.04-pad;
 if(Math.abs(x-flow(z))<half(z)+.85+pad&&!(Math.abs(x-islandCenter(z))<islandWidth(z)-1.1-pad))return false;
 return !blocked13(x,z,pad)
}
function floorAt(x,z){
 const b=spanAt13(x,z);if(b)return deck13(b,x,z);
 if(x>=-100&&x<=-40&&z>=60&&z<=165)return trailFloor13(x,z);
 if(inIsland(x,z))return 2.1+(Math.abs(x-islandCenter(z))<=1.5&&Math.abs(z)<170?.03:0);
 const y=r94bSurface(x,z);
 if(Math.abs(x+226)<=71&&Math.abs(z-245)<=49)return y+.12;
 if(Math.abs(x-256)<=55&&Math.abs(z+262)<=31)return y+(Math.abs(x-256)<=45&&Math.abs(z+262)<=24.5?.17:.08);
 if(Math.abs(x-flow(z))>half(z)+43)return y;
 const east=x>flow(z);
 for(let j=0;j<2;j++){
  const a=j?(east?-330:-310):-388,b=j?(east?322:295):388;
  if(z<a||z>b)continue;
  const step=(b-a)/75,p=a+step*Math.floor((z-a)/step);
  const f=Z=>flow(Z)+(east?1:-1)*(half(Z)+(j?(east?17:15):(east?35:34)));
  if(Math.abs(x-lerp(f(p),f(p+step),(z-p)/step))<(j?1.4:4.5))return y+.04
 }
 return y
}
let pin13=null,quest13=false;
const region13=p=>spanAt13(p.x,p.z)?(p.z<100?'Wehrsteg':'Südsteg'):inIsland(p.x,p.z)?'Vogelinsel':
 p.x<-155&&p.z>184&&p.z<312?'Gärten':p.x>152&&p.z< -174?'Sportpark':
 p.x>flow(p.z)?'Ostufer':p.x< -248?'Höhenwald':p.z>68&&p.z<152&&Math.abs(p.x-apRoad(p.z))<14?'Kieselweg':'Westufer';
