// Equal two-link chain. Preserve the planted horizontal position wherever possible.
// Outside the horizontal reach, the closest feasible toe is on the equator.
function leg31(hip,px,y,z,f){
 const half=.23,limit=.46,dx=px-hip[0],dz=z-hip[2];
 const side2=dx*dx+dz*dz;
 if(side2>limit*limit){
  const k=limit/Math.hypot(dx,dz);
  px=hip[0]+dx*k;z=hip[2]+dz*k;y=hip[1]
 }else{
  const v=Math.sqrt(Math.max(0,.2116-dx**2-dz**2));
  y=Math.max(hip[1]-v,Math.min(hip[1]+v,y))
 }
 const x=px-hip[0],h=y-hip[1],w=z-hip[2],len=Math.hypot(h,w);
 const bow=Math.sqrt(Math.max(0,half**2-(len/2)**2-x*x*.25));
 // At a purely lateral target, choose a deterministic bend about the lateral axis.
 const knee=[(hip[0]+px)*.5,(y+hip[1])/2-(len?f*w*bow/len:0),
  (z+hip[2])/2+(len?f*h*bow/len:-f*bow)];
 return [[px,y,z],knee]
}
