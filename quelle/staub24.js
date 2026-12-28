// Puffs of dust and torn grass: they show speed, a landing and a dog that overshoots. Off with reduced motion.
let dust24=[];
const soil24=(x,z)=>{
 if(spanAt13(x,z)||logAt(x,z)||near23(x,z)?.some(t=>heightOn23(t,x,z)>floorAt(x,z)+.2))return null;
 const road=Math.abs(x-xaRoadMid(z))<1.4||floorAt(x,z)-r94bSurface(x,z)>.02;return road?[.88,.81,.65]:[.65,.71,.43]
};
function puff24(x,y,z,n,size,speed=.6){
 if(calm23.matches)return;const col=soil24(x,z);if(!col)return;
 for(let i=0;i<n&&dust24.length<70;i++){
  const a=dice24()*TAU,v=speed*(.4+.6*dice24()),k=.9+.2*dice24();
  dust24.push({x:x+.12*Math.cos(a),y:y+.06,z:z+.12*Math.sin(a),vx:v*Math.cos(a),vy:.5+.7*dice24(),vz:v*Math.sin(a),t:0,end:.38+.25*dice24(),size:size*(.7+.6*dice24()),col:col.map(c=>c*k)})
 }
}
// Its own dice: the picture must never change what the dogs and butterflies do.
let seed24=0x51ab3;const dice24=()=>{seed24=Math.imul(seed24^seed24>>>15,seed24|1);seed24^=seed24+Math.imul(seed24^seed24>>>7,seed24|61);return ((seed24^seed24>>>14)>>>0)/4294967296};
function dustTick24(dt){
 for(const d of dust24){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vx*=1-3*dt;d.vz*=1-3*dt;d.vy-=1.6*dt}
 dust24=dust24.filter(d=>d.t<d.end);
 const kick=(p,v,h,size,every)=>{p.dust=(p.dust??0)-dt;if(p.dust<=0){p.dust=every;puff24(p.x-.55*Math.sin(h),p.y,p.z+.55*Math.cos(h),1,size)}};
 if(hero.fell>4.5&&!hero.top)puff24(hero.x,hero.y,hero.z,Math.min(9,Math.round(hero.fell)),.13,1.7);
 if(!hero.air&&!hero.top&&!hero.trunk&&!hero.perch&&!climb){
  // A hard turn throws up more than running straight on.
  const turn=Math.abs(hero.turn||0)/dt;if(hero.speed>5&&turn>4.5)kick(hero,hero.speed,hero.h,.18,.04);else if(hero.speed>8)kick(hero,hero.speed,hero.h,.13,.09)
 }
 for(const d of dogs23)if(!d.far&&!d.air&&Math.hypot(d.x-hero.x,d.z-hero.z)<45){
  if(d.skid)kick(d,d.speed,d.h,.24,.03);else if(d.speed>8.5)kick(d,d.speed,d.h,.15,.08)
 }
}
function dustMesh24(){
 const cs=Math.cos(yaw),sn=Math.sin(yaw),n=[0,1,0];
 for(const d of dust24){
  const u=d.t/d.end,s=d.size*Math.min(1,.45+u*2.2)*(u>.55?(1-u)/.45:1),P=(a,b)=>[d.x+cs*a*s,d.y+b*s,d.z+sn*a*s],q=[P(-1,0),P(-.5,.8),P(.5,.8),P(1,0),P(.5,-.8),P(-.5,-.8)];
  for(let i=1;i<5;i++)wingTri23(q[0],q[i+1],q[i],d.col,n)
 }
}
