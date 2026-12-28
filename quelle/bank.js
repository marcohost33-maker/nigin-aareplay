// Shared positions for the authored mesh, collision and objective logic.
const apRoad=z=>flow(z)-half(z)-15;
const apTrees=[126,103,79].map((z,i)=>({z,x:apRoad(z)+(i===1?-3.3:3.3),h:2.35+i*.32}));
const apLogs=[133,111,87].map(z=>({x:apRoad(z),z}));
const apWood=[];
{
 const old=meshMaterial;
 for(const [j,t] of apTrees.entries()){
  let {x,z,h}=t,y=r94bSurface(x,z);t.y=y+h;
  r94bTree(x,z,9.6,7301+j);meshMaterial=M_BARK;
  r94bTube([x,y-.16,z],[x,y+4.65,z],.52,.26,14,j+802);
  for(let i=0;i<6;i++){
   let a=i*TAU/6;r94bTube([x,y+.52,z],[x+Math.cos(a)*.87,y-.04,z+Math.sin(a)*.87],.14,.07,6,j+52+i)
  }
  for(let i=0;i<9;i++)env1bBox(x,y+h-.16,z+.82+(i-4)*.25,2.54,.16,.233,i%2?'#aa6e3d':'#ca9456');
  for(let s of [-1,1]){
   r94bTube([x,y+.58,z],[x+s*.86,y+h-.16,z+1.6],.105,.12,7,j+s);
   env1bBox(x+s*1.08,y+h-.39,z+.88,.16,.22,2.24,'#734121');
   env1bBox(x+s*1.13,y+h,z+1.68,.11,.59,.11,'#824729');
   env1bBox(x+s*1.13,y+h+.52,z+1.68,.145,.1,.145,'#ffcc62')
  }
  for(let i=0;i<7;i++)env1bBox(x,y+.23+i*(h-.32)/7,z+1.98,1,.095,.16,'#e0ab67');
  for(let s of [-1,1])env1bBox(x+s*.39,y,z+1.91,.09,h,.1,'#563719');
 }
 for(let t of apLogs){
  let {x,z}=t,y=r94bSurface(x,z);t.y=y+.56;meshMaterial=M_BARK;
  r94bTube([x-1.66,y+.3,z],[x+1.66,y+.3,z],.265,.256,12,123);
  for(let side of [-1,1]){
   let a=x+side*1.66;for(let j=0;j<12;j++){
    let q=k=>[a,y+.30+Math.cos(k*TAU/12)*.26,z+Math.sin(k*TAU/12)*.26];
    triangle([a,y+.3,z],q(j),q(j+1),'#e6b26f')
   }
   env1bBox(x+side*1.16,y+.535,z,.09,.028,.2,'#f7b94c')
  }
 }
 for(let i=0;i<21;i++){
  let z=69+i*4.2,x=apRoad(z)-(5+rand(i+217)*5);
  if(i%4===1)x=apRoad(z)+8+rand(i+91)*3;
  r94bTree(x,z,6.3+rand(510+i)*7.4,510+i);apWood.push({x,z,tall:6.3+rand(510+i)*7.4})
 }
 for(let i=0;i<1350;i++){
  let z=70+rand(i+734)*81,x=apRoad(z)+(i%2?1:-1)*(1.55+Math.pow(rand(i+8173),2)*6),y=r94bSurface(x,z),h=.115+rand(i+3998)*.38;
  for(let j=0;j<4;j++){
   let k=i*4+j,a=k*2.4,dx=Math.sin(a),dz=Math.cos(a),p=x+.085*dx,q=z+.085*dz;
   meshMaterial=M_LAND;
   triangle([p-.038*dz,y-.02,q+.038*dx],[p+dx*h*.58,y+h*(.65+rand(k)*.62),q+dz*h*.58],[p+.038*dz,y-.02,q-.038*dx],['#839952','#89a84e','#688447','#a8af56'][k%4]);
  }
  if(i%4===0){
   let col=['#f6c24a','#fff9cb','#bba1ef'][i%3];
   for(let j=0;j<3;j++)triangle([x-.045,y+h,z],[x+.05,y+h+.05,z],[x,y+h+.1,z+.08*(j-1)],col)
  }
  if(i%28===1)r100d1Append(r100d1Fern(x,y,z,i+731,.56))
 }
 meshMaterial=old;
}
// Low meadow grasses, coloured flowers, gravel bars and willow sprays.
{
 const old=meshMaterial;
 for(let i=0;i<2050;i++){
  let z=71+rand(i+51300)*80,sign=i%3?-1:1;
  let x=apRoad(z)+sign*(1.50+rand(i+22071)**1.9*8);
  let y=r94bSurface(x,z),h=.1+.28*rand(i+29030);
  for(let q=0;q<3;q++)meadowBlade(x+.086*q*sign,y-.022,z+.046*q,h*(.68+.32*q),.029+i%7*.003,i*3+q);
  if(i%8===0){
   meshMaterial=M_LAND;
   let hue=['#f9e5af','#ffd250','#fffdfa','#afb4fe','#ff9862'][(i/8)%5],r=.048+rand(i+737)*.042;
   for(let j=0;j<5;j++){
    let a=j*TAU/5,dx=Math.sin(a)*r,dz=Math.cos(a)*r;
    triangle([x,y+h,z],[x+dx-dz*.58,y+h+.05,z+dz+dx*.58],[x+dx+dz*.58,y+h+.05,z+dz-dx*.58],hue)
   }
   triangle([x-r*.44,y+h+.047,z],[x+r*.44,y+h+.047,z],[x,y+h+.047,z+r*.47],'#ffc12b')
  }
 }
 for(let i=0;i<870;i++){
  let z=71+rand(i+3278)*81,bank=i%3===0;
  let x=apRoad(z)+(bank?12+rand(i+6838)*2.7:(i%2?1:-1)*(1.34+rand(i+5943)**2*.8));
  meshMaterial=M_LAND;r94bPebble(x,z,(bank?.14:.038)+rand(i+5195)*(bank?.49:.125),i+3814)
 }
 for(let i=0;i<160;i++){
  let z=72+rand(i+53438)*79,x=apRoad(z)+11.3+rand(i+8421)*3.35,y=r94bSurface(x,z);
  for(let j=0;j<5;j++)meadowBlade(x+.077*j,y-.055,z-.054*j,.48+.72*rand(i*5+j),.049,i*5+j)
 }
 for(let [i,t] of apWood.concat(apTrees).entries()){
  let y=r94bSurface(t.x,t.z);meshMaterial=M_LEAVES;
  for(let j=0;j<18;j++){
   let a=TAU*j/18+i,R=1.25+.84*rand(i*70+j+98),x=t.x+Math.cos(a)*R,z=t.z+Math.sin(a)*R;
   let h=y+3.55+rand(i*71+j)*2.9;
   if(j%4===0){meshMaterial=M_BARK;r94bTube([t.x,y+2.26,t.z],[x,h,z],.095,.047,5,300+j);meshMaterial=M_LEAVES}
   r94bCrown(x,h,z,.87,.55+.58*rand(i*70+j+54),1.12,923+i*18+j)
  }
 }
 meshMaterial=old
}
