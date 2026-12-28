// Clear line of sight between camera and animal. Leaves in a narrow cone fade out by
// stipple, on a lookout the trunk as well. Geometry, collision and shadows stay untouched.
const crowns18=[
 ...r94bTrees.map(t=>({x:t.x,z:t.z,r:.47*t.h+.4,y:r94bSurface(t.x,t.z)+.12*t.h})),
 ...apWood.map(t=>({x:t.x,z:t.z,r:Math.max(3.1,.47*t.tall+.4),y:r94bSurface(t.x,t.z)+Math.min(2.3,.12*t.tall)})),
 ...apTrees.map(t=>({x:t.x,z:t.z,r:4.95,y:t.y-t.h+2.2})),
 ...hides23.map(t=>({x:t.x,z:t.z,r:t.r+.4,y:soil23(t.x,t.z)})),
 // Hedges, flower beds and the four slim trees in front of the open house.
 {x:XA31.home.x,z:XA31.home.z+6,r:15,y:XA31.home.Y}
];
// What may fade, by material: 1 leaves, blossoms and garden shrubs, 2 bark.
const fades18=new Uint8Array(32);for(const m of [2,17,19,22])fades18[m]=1;fades18[10]=2;
const veil18={leaves:0,bark:0,x:0,y:0,z:0,ex:0,ey:0,ez:0};
// The lookout an animal stands on, climbs or has just left. Null on the ground.
function lookout18(p){
 if(p.perch)return p.perch;
 if(climb)return climb.t;
 if(p.trunk)return p.trunk.t;
 if(p.top?.kind==='ast')return climbs23.find(t=>t.top===p.top);
 return p.air?apTrees.find(t=>Math.abs(p.x-t.x)<1.7&&Math.abs(p.z-t.z)<3.4&&p.y>t.y-.9)??null:null
}
// Cheap broad phase: does any crown reach into the cone at all?
function crownAhead18(ey,tgt){
 const dx=tgt[0]-ey[0],dz=tgt[2]-ey[2],q=dx*dx+dz*dz||1,top=Math.max(ey[1],tgt[1])+1.3;
 for(const c of crowns18){
  if(c.y>top)continue;
  const u=clamp(((c.x-ey[0])*dx+(c.z-ey[2])*dz)/q,0,1),a=c.x-ey[0]-u*dx,b=c.z-ey[2]-u*dz,r=c.r+2.1;
  if(a*a+b*b<r*r)return true
 }
 return false
}
// dt=0 asks for the settled state, otherwise the cone opens and closes within a few frames.
function updateVeil18(ey,tgt,dt){
 const high=!!lookout18(hero),v=veil18,k=dt>0?1-Math.exp(-dt*12):1;
 const go=(a,b)=>Math.abs(b-a)<.02?b:a+(b-a)*k;
 v.leaves=go(v.leaves,crownAhead18(ey,tgt)?1:0);v.bark=go(v.bark,high?1:0);
 v.x=tgt[0];v.y=tgt[1]-.3;v.z=tgt[2];v.ex=ey[0];v.ey=ey[1];v.ez=ey[2]
}
// Same formula as veil18() in the shaders. Returns the faded share, 0 to 1.
const ease18=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function faded18(x,y,z,bark){
 const v=veil18,k=bark?v.bark*.75:v.leaves;if(k<=0)return 0;
 const ax=v.x-v.ex,ay=v.y-v.ey,az=v.z-v.ez,bx=x-v.ex,by=y-v.ey,bz=z-v.ez;
 const t=(ax*bx+ay*by+az*bz)/Math.max(ax*ax+ay*ay+az*az,.01),u=clamp(t,0,1);
 if(t>1.06)return 0;
 const r=Math.hypot(bx-ax*u,by-ay*u,bz-az*u),R=(.5+(bark?.75:.75+.8*v.bark)*u)*k;
 let f=1-ease18(.68*R,R,r);
 if(!bark)f=Math.max(f,k*(1-ease18(.9,1.6,Math.hypot(bx,by,bz))));
 const low=y-v.y+(bark?.45:.35+.5*v.bark);
 return f*ease18(-.1,.15,low)
}
// The CPU view drops whole triangles. Long bark strips need samples along their edges.
// Nothing fades further than 1.6 m from the line of sight, on a bough or lookout 2.05 m: a sphere around the triangle that
// stays clear of it settles nearly all of them without touching the formula.
function hidden18(X,Y,Z,U,V,T,L,H,Q,bark){
 const v=veil18,cx=(X+U+L)/3-v.ex,cy=(Y+V+H)/3-v.ey,cz=(Z+T+Q)/3-v.ez;
 const ax=v.x-v.ex,ay=v.y-v.ey,az=v.z-v.ez,u=clamp((ax*cx+ay*cy+az*cz)/Math.max(ax*ax+ay*ay+az*az,.01),0,1.06);
 const ox=cx-ax*u,oy=cy-ay*u,oz=cz-az*u,px=X-v.ex-cx,py=Y-v.ey-cy,pz=Z-v.ez-cz,qx=U-v.ex-cx,qy=V-v.ey-cy,qz=T-v.ez-cz,sx=L-v.ex-cx,sy=H-v.ey-cy,sz=Q-v.ez-cz;
 const reach=1.601+.45*v.bark+Math.sqrt(Math.max(px*px+py*py+pz*pz,qx*qx+qy*qy+qz*qz,sx*sx+sy*sy+sz*sz));
 if(ox*ox+oy*oy+oz*oz>reach*reach)return false;
 if(faded18(cx+v.ex,cy+v.ey,cz+v.ez,bark)>.35)return true;
 for(let k=0;k<1;k+=.25){
  const j=1-k;
  if(faded18(X*j+U*k,Y*j+V*k,Z*j+T*k,bark)>.35||faded18(U*j+L*k,V*j+H*k,T*j+Q*k,bark)>.35||faded18(L*j+X*k,H*j+Y*k,Q*j+Z*k,bark)>.35)return true
 }
 return false
}
