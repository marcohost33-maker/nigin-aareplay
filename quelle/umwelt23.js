// Things to climb and places to hide. One list feeds the drawing, the collision, the map and the dogs.
// tops23: everything an animal can stand on, y is the top, lo the underside. hides23: bushes and tall grass.
const tops23=[],hides23=[],spots23=[];
const places23={
 stroh:[[-86,138],[-66,190],[18,-8],[-214,262],[-240,284],[124,106],[272,-240]],
 fels:[[-90,118],[-82,204],[14.5,-41],[-176,232],[130,72],[236,-280],[-308,-118],[-316,-150]],
 holz:[[-84,156],[-5,-79.5],[-190,256],[122,130],[-300,-138]],
 rast:[[-60,160],[40,60],[-206,238],[148.5,79],[240,-222]],
 busch:[[-80,148],[-94,130],[-94,172],[-66,207],[-88,82],[-94,216],[-3,-54],[18,-24],[8,-120],[38,80],[-218,250],[-200,248],[-204,274],[-270,238],[122,92],[138,84],[150,110],[246,-276],[270,-270],[226,-262],[-314,-128],[-292,-126],[-324,-140]],
 gras:[[-58,150],[-73.5,171],[-84,186],[-86,100],[14,-70],[2,-30],[-7,-103.5],[42,110],[-228,264],[-184,242],[-252,272],[118.5,117],[132,120],[118,66],[262,-248],[238,-240],[286,-256],[-304,-128],[-318,-108],[-296,-152]],
 // Every meadow with a dog gets trees to flee to. Their boughs hang lower than in the forest.
 baum:[[-101.5,191],[-80,235.5],[-82.5,216],[19,-75],[-232.5,283.5],[-255.5,263.5],[-218.5,228.5],[151,116.5],[104.5,75],[143.5,69],[244.5,-226.5],[295,-223],[229,-292.5],[-337.5,-127.5],[-325,-107],[-293.5,-102.5]]
};
// The game raises gardens and sports ground a little above the terrain. Nothing stands on a path.
const soil23=(x,z)=>r94bSurface(x,z)+(Math.abs(x+226)<=71&&Math.abs(z-245)<=49?.12:Math.abs(x-256)<=55&&Math.abs(z+262)<=31?.08:0);
// A face of a convex body, wound outwards.
function face23(p,mid,color){
 const [a,b,c]=p,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);
 const n=(u[1]*w[2]-u[2]*w[1])*(a[0]-mid[0])+(u[2]*w[0]-u[0]*w[2])*(a[1]-mid[1])+(u[0]*w[1]-u[1]*w[0])*(a[2]-mid[2]);
 if(n<0)p=p.slice().reverse();
 for(let i=2;i<p.length;i++)triangle(p[0],p[i-1],p[i],color)
}
// Box in the turned frame of a place, centre (u,v) in metres from it. `solid` makes it a thing to stand on.
function block23(o,u,v,y,w,h,d,color,solid='',turn=0){
 const x=o.x+u*o.c-v*o.s,z=o.z+u*o.s+v*o.c,r=o.rot+turn,c=Math.cos(r),s=Math.sin(r),mid=[x,y+h/2,z];
 const q=(i,j,k)=>[x+i*w/2*c-j*d/2*s,y+k*h,z+i*w/2*s+j*d/2*c];
 const tone=k=>r94bTone([1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),k);
 face23([q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1)],mid,tone(1.05));
 for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])face23([q(...a,0),q(...b,0),q(...b,1),q(...a,1)],mid,tone(.92));
 if(solid)tops23.push({x,z,c,s,a:w/2,b:d/2,y:y+h,lo:y,kind:solid});
 return [x,z]
}
// A lying trunk along u: rounded in the picture, a narrow board for the feet.
function trunk23(o,u,v,y,len,r,id,turn=0,solid='stamm'){
 const x=o.x+u*o.c-v*o.s,z=o.z+u*o.s+v*o.c,a=o.rot+turn,c=Math.cos(a),s=Math.sin(a),h=len/2,A=[x-h*c,y+r,z-h*s],B=[x+h*c,y+r,z+h*s];
 r94bTube(A,B,r,r*.95,10,id);
 for(const [p,k] of [[A,1],[B,.95]])for(let j=0;j<10;j++){
  const q=n=>[p[0]-s*Math.cos(n*TAU/10)*r*k,p[1]+Math.sin(n*TAU/10)*r*k,p[2]+c*Math.cos(n*TAU/10)*r*k];
  face23([p,q(j),q(j+1)],[x,y+r,z],j%2?'#e0ac6c':'#d29a5a')
 }
 if(solid)tops23.push({x,z,c,s,a:h,b:r*.8,y:y+2*r-.02,lo:y,kind:solid})
}
function bale23(o,u,v,level,id,turn=0){
 const h=.76,y=soil23(o.x,o.z)+level*h-(level?0:.06),w=1.62,d=1.02;
 block23(o,u,v,y,w,h+(level?0:.06),d,['#dcb75c','#d3aa4e','#e2c06a'][(id+30)%3],'stroh',turn);
 for(const k of [-.42,.42]){
  const a=k*Math.cos(turn),b=k*Math.sin(turn);block23(o,u+a,v+b,y-.004,.07,h+(level?.016:.076),d+.03,'#8d6b34','',turn)
 }
}
function boulder23(o,u,v,R,h,id){
 const x=o.x+u*o.c-v*o.s,z=o.z+u*o.s+v*o.c,y=soil23(x,z),mid=[x,y+h*.4,z],n=11,rim=[[-.35,1],[.3,1.04],[.72,.9],[1,.7]];
 const at=(k,j)=>{const a=j%n*TAU/n+rand(id)*6,q=R*rim[k][1]*(1+.13*(rand(id*31+j%n*7+k)-.5));return [x+q*Math.cos(a),y+h*(rim[k][0]+(k<3?.07*(rand(id*17+j%n+k*13)-.5):0)),z+q*Math.sin(a)]};
 for(let k=0;k<3;k++)for(let j=0;j<n;j++){
  const c=[[126,129,122],[140,140,131],[116,121,113]][(j+k+id)%3];
  face23([at(k,j),at(k,j+1),at(k+1,j+1),at(k+1,j)],mid,r94bTone(c,k===2?1.06:.9))
 }
 for(let j=0;j<n;j++)face23([[x,y+h+.02,z],at(3,j),at(3,j+1)],mid,r94bTone([112,132,78],.92+.2*rand(id+j)));
 tops23.push({x,z,c:1,s:0,r:R,y:y+h,lo:y,h,kind:'fels'})
}
function bush23(x,z,id){
 const y=soil23(x,z);
 for(let j=0;j<8;j++){
  const a=j*TAU/8+id,q=1.12+.16*rand(id*7+j),X=x+q*Math.cos(a),Z=z+q*Math.sin(a);
  r94bCrown(X,soil23(X,Z)+.52+.12*rand(id+j),Z,.62,.62+.12*rand(id*3+j),.6,41000+id*9+j)
 }
 for(let j=0;j<4;j++){const a=j*TAU/4+id*2;r94bCrown(x+.42*Math.cos(a),y+1.12,z+.42*Math.sin(a),.66,.5,.62,43000+id*5+j)}
 const old=meshMaterial;meshMaterial=M_LAND;
 for(let j=0;j<26;j++){
  const a=j*2.4+id,t=j%5/5,q=1.72-.85*t,X=x+q*Math.cos(a),Z=z+q*Math.sin(a),Y=y+.72+t*.86,r=.085+.03*rand(id+j);
  for(let k=0;k<3;k++){const b=a+k*TAU/3;face23([[X,Y+.02,Z],[X+r*Math.cos(b),Y,Z+r*Math.sin(b)],[X+r*Math.cos(b+1.5),Y+.05,Z+r*Math.sin(b+1.5)]],[x,y+.6,z],j%4?'#fff6ea':'#f6bfd0')}
 }
 meshMaterial=old;hides23.push({x,z,r:1.7,kind:'busch'})
}
function grass23(x,z,id){
 const old=meshMaterial;meshMaterial=M_LAND;
 for(let i=0;i<230;i++){
  const a=i*2.39996,q=2.35*Math.sqrt((i+.5)/230),X=x+q*Math.cos(a)+.1*(rand(id*999+i)-.5),Z=z+q*Math.sin(a),y=soil23(X,Z)-.03;
  const h=(1.2-.32*q/2.35)*(.78+.4*rand(id*77+i)),b=rand(id*13+i)*TAU,w=.046,bend=.16+.2*rand(i+id),dx=Math.cos(b),dz=Math.sin(b),col=['#8a9a4c','#a3a850','#758a41','#b7b465'][i%4];
  const m=[X+dx*bend*.35,y+h*.62,Z+dz*bend*.35],t=[X+dx*bend,y+h,Z+dz*bend];
  triangle([X-dz*w,y,Z+dx*w],[X+dz*w,y,Z-dx*w],m,col);triangle([m[0]-dz*w*.7,m[1],m[2]+dx*w*.7],[m[0]+dz*w*.7,m[1],m[2]-dx*w*.7],t,col);
  if(i%6===0)triangle([t[0]-.035,t[1]-.02,t[2]],[t[0]+.035,t[1]-.02,t[2]],[t[0]+dx*.03,t[1]+.17,t[2]+dz*.03],'#a27b48')
 }
 meshMaterial=old;hides23.push({x,z,r:2.35,kind:'gras'})
}
{
 const old=meshMaterial,build={
  // A staircase of bales: every step is one jump, the top is out of reach for a dog.
  stroh(o,id){for(const [u,v,l,t] of [[-1.7,.1,0,0],[0,-.56,0,0],[0,.56,0,0],[1.7,-.1,0,0],[.25,-.1,1,PI/2],[1.4,0,1,PI/2],[1.05,0,2,0]])bale23(o,u,v,l,id+Math.round(u*3),t)},
  fels(o,id){for(const [u,v,R,h] of [[-2.7,1.1,1.05,.62],[-1,-1.5,1.35,1.12],[1.5,.5,1.75,1.75]])boulder23(o,u,v,R,h,id*5+Math.round(R*9))},
  holz(o,id){
   const y=soil23(o.x,o.z);meshMaterial=M_BARK;
   trunk23(o,-.4,1.9,y-.05,5,.36,id,.1);
   for(let l=0;l<3;l++)for(let k=0;k<5-l;k++)trunk23(o,1.1,-1.5+(k-(4-l)/2)*.44,y+l*.38-.03,2.2,.215,id+l*7+k,0,'');
   tops23.push({x:o.x+1.1*o.c+1.5*o.s,z:o.z+1.1*o.s-1.5*o.c,c:o.c,s:o.s,a:1.1,b:.72,y:y+1.15,lo:y,kind:'holz'});
   trunk23(o,-2,-1.3,y-.06,.62,.38,id+40,PI/2,'');meshMaterial=M_LAND;
   block23(o,-2.05,-.2,y-.03,.92,.92,.92,'#b98a52','kiste',.3);block23(o,-2.05,-.2,y+.2,.95,.07,.95,'#8b6238','',.3);block23(o,-2.05,-.2,y+.62,.95,.07,.95,'#8b6238','',.3)
  },
  rast(o,id){
   const y=soil23(o.x,o.z);
   for(let k=-1;k<=1;k++)block23(o,0,k*.33,y+.74,2.3,.08,.31,k?'#b88752':'#c4945c');
   tops23.push({x:o.x,z:o.z,c:o.c,s:o.s,a:1.15,b:.49,y:y+.82,lo:y+.7,kind:'tisch'});
   for(const k of [-1,1]){block23(o,0,k*.92,y+.42,2.3,.07,.32,'#a8773f','bank');for(const e of [-.85,.85])block23(o,e,k*.92,y-.1,.1,.53,.26,'#5f452c')}
   for(const e of [-.85,.85]){block23(o,e,0,y-.1,.12,.85,.7,'#5f452c');block23(o,e,0,y+.35,.11,.08,1.9,'#6d5034')}
   for(let k=0;k<7;k++)block23(o,-1.95+k*.65,-2.5,y-.15,.66,.98+.08*rand(id+k),.52,['#9a968b','#a8a294','#8c8a80'][k%3]);
   tops23.push({x:o.x+2.5*o.s,z:o.z-2.5*o.c,c:o.c,s:o.s,a:2.28,b:.26,y:y+.88,lo:y,kind:'mauer'})
  }};
 let id=0;
 for(const [kind,list] of Object.entries(places23))for(const [x,z] of list){
  id++;const rot=rand(id*91)*TAU,o={x,z,rot,c:Math.cos(rot),s:Math.sin(rot)};meshMaterial=M_LAND;spots23.push({x,z,kind});
  if(kind==='busch')bush23(x,z,id);else if(kind==='gras')grass23(x,z,id);else if(kind==='baum'){const tall=7.4+1.6*rand(id*7);r94bTree(x,z,tall,9*id+4);apWood.push({x,z,tall})}else build[kind](o,id)
 }
 meshMaterial=old
}
