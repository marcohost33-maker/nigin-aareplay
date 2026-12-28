// The tail came as six beads: its radius swings by a third around every joint. Give it one smooth taper.
let tail23;
{
 const axis=skinAsset.bones.slice(16,22).map(b=>b.origin),v=cat.v,count=v.length/3,at=new Map(),bins=new Float64Array(80),hits=new Float64Array(80);
 axis.push(axis[5].map((x,i)=>2*x-axis[4][i]));
 for(let i=0;i<count;i++){
  let share=0;for(let k=0;k<4;k++)if(cat.j[i*4+k]>=16)share+=cat.w[i*4+k];if(share<.5)continue;
  let best=null;
  for(let s=0;s<6;s++){
   const a=axis[s],d=axis[s+1].map((x,k)=>x-a[k]),p=[0,1,2].map(k=>v[i*3+k]-a[k]),t=clamp((p[0]*d[0]+p[1]*d[1]+p[2]*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]),s?0:-1,s===5?1.5:1);
   const off=p.map((x,k)=>x-t*d[k]),r=Math.hypot(...off);if(!best||r<best.r)best={r,s:s+t,off}
  }
  at.set(i,{...best,share});const b=clamp(Math.round((best.s+1)*10),0,79);bins[b]+=best.r;hits[b]++
 }
 const mean=s=>{let a=0,n=0;for(let b=0;b<80;b++){const d=(b/10-1-s)/.09,w=hits[b]*Math.exp(-d*d);a+=w*(hits[b]?bins[b]/hits[b]:0);n+=w}return n?a/n:.05};
 const goal=s=>lerp(.078,.037,clamp(s/5.2,0,1)),end=goal(5.2)/mean(5.2);
 for(const [i,q] of at){
  // Fade in at the root, keep the shape of the rounded tip.
  const k=lerp(1,q.s>5.2?end:goal(q.s)/mean(q.s),clamp((q.s+.1)/.6,0,1)*clamp((q.share-.5)*4,0,1));
  for(let c=0;c<3;c++)v[i*3+c]+=q.off[c]*(k-1)
 }
 // Mean radius of the finished mesh from root to tip, for the test.
 tail23=()=>{
  const sum=Array(62).fill(0),n=Array(62).fill(0);
  for(const [i,q] of at){const b=Math.round(q.s*10);if(b<0||b>54)continue;const a=axis[Math.min(5,Math.floor(q.s))],e=axis[Math.min(5,Math.floor(q.s))+1],t=q.s-Math.min(5,Math.floor(q.s));sum[b]+=Math.hypot(...a.map((x,c)=>v[i*3+c]-lerp(x,e[c],t)));n[b]++}
  return sum.map((x,b)=>n[b]>3?x/n[b]:0).filter(Boolean)
 };
 // Normals of the changed part from its triangles, shared by corners in the same place.
 const sum=new Map(),key=i=>v[i*3].toFixed(5)+','+v[i*3+1].toFixed(5)+','+v[i*3+2].toFixed(5);
 for(let f=0;f<cat.f.length;f+=3){
  const t=[cat.f[f],cat.f[f+1],cat.f[f+2]];if(!t.some(i=>at.has(i)))continue;
  const [a,b,c]=t.map(i=>[v[i*3],v[i*3+1],v[i*3+2]]),n=cross(sub(b,a),sub(c,a));
  for(const i of t){const k=key(i),s=sum.get(k)||[0,0,0];for(let c=0;c<3;c++)s[c]+=n[c];sum.set(k,s)}
 }
 for(const [i,q] of at){
  if(q.s<.45)continue;const n=norm(sum.get(key(i))),flip=dot(n,[cat.n[i*3],cat.n[i*3+1],cat.n[i*3+2]])<0?-1:1;
  for(let c=0;c<3;c++)cat.n[i*3+c]=n[c]*flip
 }
}
