// Shared mesh and support samples. Each strip is a metre long.
const spans13=[{a:-66,b:21,z:54,west:true},{a:26,b:112,z:176,west:false}];
function spanAt13(x,z,pad=0){
 for(const b of spans13)if(x>=b.a-pad&&x<=b.b+pad&&Math.abs(z-b.z)<=2.8+pad)return b;
 return null
}
function deck13(b,x,z){
 const i=Math.min(b.rows.length-2,Math.max(0,Math.floor(x-b.a))),u=x-b.a-i,v=(z-b.z+2.8)/5.6;
 const [a,d]=b.rows[i],[c,e]=b.rows[i+1];
 return u>=v?a+(c-a)*u+(e-c)*v:a+(d-a)*v+(e-d)*u
}
function crossing13(b){
 const old=meshMaterial;
 const height=(x,z)=>{
  const ends=b.west?[12,11]:[8,16];
  const left=x-b.a,right=b.b-x,t=Math.min(1,left/ends[0],right/ends[1]);
  const at=left<right?b.a:b.b;
  const y=r94bSurface(at,z)+.025;
  return y+(3.35-y)*t
 };
 b.rows=[];
 for(let x=b.a;x<=b.b;x++)b.rows.push([height(x,b.z-2.8),height(x,b.z+2.8)]);
 for(let x=b.a;x<b.b;x++){
  const pt=(X,s,h=0)=>[X,deck13(b,X,b.z+s)+h,b.z+s];
  meshMaterial=M_PATH;
  quad(pt(x,-2.8),pt(x,2.8),pt(x+1,2.8),pt(x+1,-2.8),['#cda878','#d3b385','#c9a979','#dbbc8b'][(x+100)%4]);
  meshMaterial=M_LAND;
  for(let sign of [-1,1]){
   const z=sign*2.62;
   const beam=(lo,hi,off,col)=>quad(pt(x,off,lo),pt(x,off,hi),pt(x+1,off,hi),pt(x+1,off,lo),col);
   beam(-.34,0,sign*2.8,'#674936');
   beam(.88,1,z,'#775137');beam(.42,.49,z,'#a57a51');
   quad(pt(x,z-.09,1),pt(x,z+.09,1),pt(x+1,z+.09,1),pt(x+1,z-.09,1),'#efc389');
   if((x-b.a)%3===0)box(x,pt(x,z)[1]-.15,b.z+z,.17,1.24,.17,'#564235');
   if((x-b.a)%12===6&&x<b.b-3)box(x,-2,b.z+sign*1.94,.54,pt(x,z)[1]+1.97,.54,'#76695b')
  }
 }
 meshMaterial=old
}
