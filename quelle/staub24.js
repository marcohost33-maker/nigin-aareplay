// Puffs of dust and torn grass: they show speed, a landing and a dog that overshoots. Off with reduced motion.
let dust24=[];
const soil24=(x,z)=>{
 if(spanAt13(x,z)||logAt(x,z)||near23(x,z)?.some(t=>heightOn23(t,x,z)>floorAt(x,z)+.2))return null;
 const road=Math.abs(x-xaRoadMid(z))<1.4||floorAt(x,z)-r94bSurface(x,z)>.02;return road?[.62,.56,.43]:[.27,.36,.17]
};
function puff24(x,y,z,n,size,speed=.6){
 if(calm23.matches)return;const col=soil24(x,z);if(!col)return;
 for(let i=0;i<n&&dust24.length<70;i++){
  const a=dice24()*TAU,v=speed*(.4+.6*dice24()),k=.9+.2*dice24();
  dust24.push({x:x+.12*Math.cos(a),y:y+.06,z:z+.12*Math.sin(a),vx:v*Math.cos(a),vy:.5+.7*dice24(),vz:v*Math.sin(a),t:0,end:.38+.25*dice24(),size:size*(.7+.6*dice24()),spin:dice24()*TAU,grass:col[0]<.4,col:col.map(c=>c*k)})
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
  // Torn grass is a tumbling blade or two, dust on the road a soft ball.
  if(d.grass){const w=d.spin+9*d.t,l=1.25,e=(a,k)=>P(l*k*Math.cos(w+a),l*k*Math.sin(w+a)),k1=e(0,1),k2=e(2.7,.55),k3=e(-2.7,.45),k4=e(1.5,.9),k5=e(-1.2,.3);wingTri23(k1,k2,k3,d.col,n);wingTri23(k1,k3,k2,d.col,n);wingTri23(k4,k3,k5,d.col,n);wingTri23(k4,k5,k3,d.col,n);continue}
  for(let i=1;i<5;i++)wingTri23(q[0],q[i+1],q[i],d.col,n)
 }
}
// Wind at a full sprint: thin bright streaks beside the way that the animal runs past. They widen the feeling of speed
// without blurring the picture. Off with reduced motion.
let wind25=[],windNext25=0;
function windTick25(dt){
 for(const w of wind25)w.t+=dt;wind25=wind25.filter(w=>w.t<w.end);
 const v=hero.speed,on=!calm23.matches&&v>9.2&&!hero.trunk&&!climb;if(!on){windNext25=0;return}
 if((windNext25-=dt)<=0&&wind25.length<26){
  windNext25=.034-.014*clamp((v-10)/4,0,1);const a=Math.atan2(hero.vx,-hero.vz),s=(dice24()<.5?-1:1)*(1.1+2.4*dice24()),f=3+6*dice24();
  wind25.push({x:hero.x+Math.sin(a)*f+Math.cos(a)*s,y:hero.y+.35+2.1*dice24(),z:hero.z-Math.cos(a)*f+Math.sin(a)*s,a,len:.7+.075*v*(.6+dice24()),t:0,end:.42+.2*dice24()})
 }
}
function windMesh25(){
 // As thin on the screen near the eye as far from it, and none right in front of it.
 const n=[0,1,0],f=zoom*Math.cos(pitch),ex=hero.x-Math.sin(yaw)*f,ey=hero.y+1+zoom*Math.sin(pitch),ez=hero.z+Math.cos(yaw)*f;
 for(const w of wind25){
  const far=Math.hypot(w.x-ex,w.y-ey,w.z-ez);if(far<1.6)continue;
  const k=Math.sin(PI*w.t/w.end),l=w.len*k/2,h=clamp(.0024*far,.003,.03)*(.5+.5*k),dx=Math.sin(w.a)*l,dz=-Math.cos(w.a)*l,c=[.93,.97,.95],a=[w.x-dx,w.y,w.z-dz],b=[w.x+dx,w.y,w.z+dz],u=[w.x,w.y+h,w.z],d=[w.x,w.y-h,w.z];
  wingTri23(a,d,b,c,n);wingTri23(a,b,u,c,n);wingTri23(b,d,a,c,n);wingTri23(b,a,u,c,n)
 }
}
