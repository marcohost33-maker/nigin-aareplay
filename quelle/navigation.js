// 0.5 m raster in local coordinates. Only walkable links, followed by line-of-sight pruning.
/*ROUTE13*/
clearNet23();
const nx=57,nz=159,walkGrid=new Int8Array(nx*nz),links=new Int16Array(nx*nz),queue=new Int16Array(nx*nz);
const cell=i=>({x:-79+(i%nx)*.5,z:72+Math.floor(i/nx)*.5});
// A segment can graze a log between two point samples. Use both world axes
// and the line normal, including a margin for steering at smoothed waypoints.
const guideBoxes=[
 ...apLogs.map(t=>({x:t.x,z:t.z,w:2.06,h:.72})),
 ...apTrees.map(t=>({x:t.x,z:t.z+.825,w:1.79,h:1.495}))
];
function insideBox(p,b){return Math.abs(p.x-b.x)<=b.w&&Math.abs(p.z-b.z)<=b.h}
function cutsBox(a,b,t){
 const u=(b.x-a.x)*.5,v=(b.z-a.z)*.5;
 const x=a.x+u-t.x,z=a.z+v-t.z;
 return Math.abs(x)<=t.w+Math.abs(u)&&Math.abs(z)<=t.h+Math.abs(v)
  &&Math.abs(x*v-z*u)<=t.w*Math.abs(v)+t.h*Math.abs(u)+1e-12
}
function cellOK(i){
 if(!walkGrid[i]){
  const {x,z}=cell(i);
  walkGrid[i]=!guideBoxes.some(t=>insideBox({x,z},t))&&valid(x,z)&&!logAt(x,z)&&!apLogs.some(t=>Math.abs(x-t.x)<2.14&&Math.abs(z-t.z)<.78)&&!obstacles.some(t=>Math.hypot(x-t.x,z-t.z)<1.08)?1:-1
 }
 return walkGrid[i]===1
}
function clearLink(a,b){
 for(const t of guideBoxes){
  if(!insideBox(a,t)&&!insideBox(b,t)&&cutsBox(a,b,t))return false
 }
 let n=Math.max(1,Math.ceil(dist(a,b)/.16));
 for(let i=1;i<=n;i++){
  let x=lerp(a.x,b.x,i/n),z=lerp(a.z,b.z,i/n);
  if(!valid(x,z)||logAt(x,z)&&!logAt(a.x,a.z))return false
 }
 return true
}
function nearest(p){
 let x=Math.round((p.x+79)*2),z=Math.round((p.z-72)*2),best=-1,d=2;
 for(let a=Math.max(0,x-3);a<=Math.min(nx-1,x+3);a++)for(let b=Math.max(0,z-3);b<=Math.min(nz-1,z+3);b++){
  let i=b*nx+a,q=cell(i),m=dist(q,p);
  if(m<d&&cellOK(i)&&clearLink(p,q)){best=i;d=m}
 }
 return best
}
function localPath13(a,b){
 if(clearLink(a,b))return [{x:b.x,z:b.z}];
 let start=nearest(a),end=nearest(b);
 if(start<0||end<0)return [];
 links.fill(-1);let head=0,tail=0;queue[tail++]=start;links[start]=start;
 while(head<tail&&links[end]<0){
  let u=queue[head++],col=u%nx;
  for(let i of [-nx,nx,-1,1]){
   let j=u+i;if(j<0||j>=links.length||links[j]>=0||i===1&&col===nx-1||i===-1&&col===0||!cellOK(j))continue;
   links[j]=u;queue[tail++]=j
  }
 }
 if(links[end]<0)return [];
 let reversed=[{x:b.x,z:b.z}];for(let j=end;;j=links[j]){reversed.push(cell(j));if(j===start)break}
 let from=a,result=[];
 for(let i=reversed.length-1;i>=0;){
  let next=i;
  while(next>0&&clearLink(from,reversed[next-1]))next--;
  if(!clearLink(from,reversed[next]))return [];
  from=reversed[next];result.push(from);i=next-1
 }
 return result
}
let trail=[],following=false,prevStage=-1,stuck=0,nextCheck=0;
function guide(){
 let j=target();trail=j&&!hero.perch&&!climb?pathTo(hero,j):[];prevStage=stage;nextCheck=clock+(j&&dist(j,hero)>35?4:.5)
}
let guidedByPad28=false;
function stopGuide(){guidedByPad28=false;following=false;stuck=0}
function toggleGuide(fromPad=false){
 if(!target()){openMap13();return}
 if(following){stopGuide();tip('Wegführung beendet.');return}
 if(hero.air||hero.perch||!target()){tip(hero.perch?'Erst absteigen.':'Kein neues Ziel am Boden.');return}
 if(ready()){align();return}
 if(!waypoint&&dist(hero,target())<(pin13 ? .86 : 1.1)){tip('Du bist schon am Ziel.');return}
 guide();if(!trail.length){tip('Kein freier Weg. Einen Schritt zurückgehen.');return}
 guidedByPad28=fromPad;following=true;hero.rest=false;hero.sneak=false;sense=clock+14;tip(pin13&&!waypoint?'Zum Ziel · selbst laufen zum Stoppen.':waypoint?'Zum Absprung · selbst laufen zum Stoppen.':'Bis zum Zeichen · selbst laufen zum Stoppen.',1.7)
}
let reach18=1,pace19=0,settle18=0,lift25=0,rise25=0;
// Terrain between eye and animal lifts the eye until the line of sight to the middle of the
// body, .45 m below the point it looks at, runs above the meadow. The ground is continuous, so the result needs no smoothing over time.
function overHill19(tgt,dx,dz,high){
 for(let k=1;k<=10;k++){
  const s=k/10;high=Math.max(high,(floorAt(tgt[0]+dx*s,tgt[2]+dz*s)+.1+.25*s-tgt[1]+.45*(1-s))/s)
 }
 return high
}
// Bales, boulders and wood piles: the eye swings up on its circle around the animal until it either looks over the thing or
// stands in front of it. The sides count as steep slopes, so the angle grows with the way instead of jumping.
function overThings25(tgt,dx,dz,f,up){
 const from=up;
 for(let d=.3;d<f*Math.cos(up)+.35;d+=.2){
  const x=tgt[0]+dx*d,z=tgt[2]+dz*d,list=near23(x,z);if(!list)continue;
  let high=none23;
  for(const t of list){
   if(t.kind==='ast')continue;
   const a=x-t.x,b=z-t.z,out=t.r?Math.hypot(a,b)-t.r:Math.max(Math.abs(a*t.c+b*t.s)-t.a,Math.abs(b*t.c-a*t.s)-t.b);
   if(out<.7)high=Math.max(high,t.y-3*Math.max(0,out-.1))
  }
  const over=Math.atan((high+.12-tgt[1]+.55*Math.max(0,1-d/f))/d),before=Math.acos(clamp((d-.35)/f,0,1));
  up=Math.max(up,Math.min(over,before,1.2))
 }
 return up-from
}
function camera(dt){
 const dash=calm23.matches?0:rush23*rush23*(3-2*rush23);let f=zoom*(innerWidth/innerHeight<.8?1.33:1)*(1-.09*dash),tgt=[hero.x,hero.y+1.05,hero.z];
 let dx=-Math.sin(yaw),dz=Math.cos(yaw);
 const lift=overThings25(tgt,dx,dz,f,pitch);
 if(dt>0){const off=lift25-lift,w=off<0?22:9,push=(rise25+w*off)*dt,fade=Math.exp(-w*dt);lift25=lift+(off+push)*fade;rise25=(rise25-w*push)*fade}
 const up=dt>0?lift25+pitch:lift+pitch,span=f*Math.cos(up);let hit=span;
 const deck=lookout18(hero);
 hit=camHit13(hero.x,hero.z,dx,dz,span,deck,tgt[1],Math.tan(up));
 // Obstacles pull the camera in at once. Everything else, around a lookout also the way in, runs on a critically damped
 // spring (closed form, so any frame time is stable). It sets off gently: close to the animal a small step turns the view a lot.
 if(dt>0){
  settle18=deck?.7:Math.max(0,settle18-dt);
  const now=hit/span,off=reach18-now,w=settle18?8:12,push=(pace19+w*off)*dt,fade=Math.exp(-w*dt);
  const next=off>0&&!settle18?now:now+(off+push)*fade;
  if(next===now||off*(next-now)<0||Math.abs(next-now)<.002){reach18=now;pace19=0}
  else{reach18=next;pace19=(pace19-w*push)*fade}
  hit=reach18*span
 }
 let high=Math.sin(up)*f;const part=hit/span;
 high=Math.max(high*part,clamp((1-part)/.12,0,1)*(1.15+.5*(1-part)));
 high=overHill19(tgt,dx*hit,dz*hit,high);
 let ey=[hero.x+hit*dx,tgt[1]+high,hero.z+hit*dz];
 updateVeil18(ey,tgt,dt);
 // A sprint opens the view and brings it a little closer: the animal keeps its size while the world rushes past. The CPU view
 // needs the same angle.
 const fov=(58+10*dash)*PI/180;
 return {ey,tgt,tan:Math.tan(fov/2),mat:mul(persp(fov,vqAspect(),.09,1100),lookAt(ey,tgt))}
}
