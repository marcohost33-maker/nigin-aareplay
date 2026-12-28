// Coordinates relative to the pad centre, in CSS pixels, positive Y down.
export function stickVector(x,y,radius,dead=.135){
 if(![x,y,radius,dead].every(Number.isFinite)||radius<=0||dead<0||dead>=1)throw RangeError('stick');
 const length=Math.hypot(x,y);
 if(!Number.isFinite(length))throw RangeError('magnitude');
 const amount=Math.min(1,Math.max(0,(length/radius-dead)/(1-dead)));
 return amount?[x/length*amount,y/length*amount]:[0,0]
}
// Interleaved vertex array, column-major matrix. Retain w for near-plane clipping.
// The caller owns the reused destination. Never share a buffer with a source.
export function projectXYW(a,stride,n,m,out){
 if(![a,m].every(x=>x instanceof Float32Array||x instanceof Float64Array)||
   !(out instanceof Float64Array)||out.buffer===a.buffer||out.buffer===m.buffer||
   !Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(stride)||stride<3||
   n*stride>a.length||n*3>out.length||m.length!==16||!m.every(Number.isFinite))throw RangeError('layout');
 for(let j=0;j<n;j++){
  const i=j*stride,X=a[i],Y=a[i+1],Z=a[i+2];
  if(![X,Y,Z].every(Number.isFinite))throw RangeError('vertex');
  for(let k=0;k<3;k++){
   const r=k===2?3:k;
   const v=X*m[r]+Y*m[r+4]+Z*m[r+8]+m[r+12];
   if(!Number.isFinite(v))throw RangeError('projection');
   out[3*j+k]=v
  }
 }
 return n
}
