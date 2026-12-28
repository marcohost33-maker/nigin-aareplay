// The picture of a dog: soft tubes along a skeleton that is posed anew for every frame, about 700 triangles.
// Lengths in metres at size 1 (shoulder .74 m). Local axes: right, up, forward.
const rgb23=t=>[1,3,5].map(i=>parseInt(t.slice(i,i+2),16)/255),blend23=(a,b,t)=>t<=0?a:t>=1?b:a.map((v,i)=>v+(b[i]-v)*t);
const ink23=rgb23('#17171a'),white23=rgb23('#f3ede0'),rust23=rgb23('#a4561f'),nose23=rgb23('#0f0f12'),tongue23=rgb23('#e0707a');
// Coats: each function gets the place along the part (0 to 1) and how far it looks up (-1 belly, 1 back).
const breeds23=[
 {name:'Bäri',kind:'Berner Sennenhund',size:1.6,fluff:1.14,ear:'hang',tail:'busch',voice:.78,band:rgb23('#c33b32'),
  body:(u,v)=>v<-.45&&u>.55?white23:blend23(ink23,rust23,v<-.5?.2:0),neck:(u,v)=>v<-.35?white23:ink23,
  head:(u,v,w)=>Math.abs(w)<.3&&v>.2||u>.72?white23:v<-.05&&u>.3?rust23:ink23,leg:u=>u<.42?ink23:u<.8?rust23:white23,tip:u=>u>.8?white23:ink23,flap:ink23},
 {name:'Luna',kind:'Golden Retriever',size:1.46,fluff:1.1,ear:'hang',tail:'busch',voice:1,band:rgb23('#3b7fb8'),
  body:(u,v)=>blend23(rgb23('#c98f45'),rgb23('#ecca8e'),clamp(.3-v*.7,0,1)),neck:(u,v)=>blend23(rgb23('#cf9850'),rgb23('#efd19a'),clamp(.2-v,0,1)),
  head:(u,v)=>blend23(rgb23('#cc944b'),rgb23('#eed09b'),clamp(u*.7-v*.35,0,1)),leg:u=>blend23(rgb23('#cd964e'),rgb23('#f0d6a4'),u),tip:()=>rgb23('#e2b973'),flap:rgb23('#a86c2e')},
 {name:'Blässli',kind:'Appenzeller Sennenhund',size:1.3,fluff:1,ear:'hang',tail:'ringel',voice:1.2,band:rgb23('#e8b93e'),
  body:(u,v)=>v<-.4&&u>.5?white23:ink23,neck:(u,v)=>v<-.3?white23:ink23,
  head:(u,v,w)=>Math.abs(w)<.26&&v>.1||u>.74?white23:v<0&&u>.25?rust23:ink23,leg:u=>u<.34?ink23:u<.7?rust23:white23,tip:u=>u>.72?white23:ink23,flap:ink23},
 {name:'Rocky',kind:'Border Collie',size:1.34,fluff:1.12,ear:'knick',tail:'busch',voice:1.12,band:rgb23('#58a868'),
  body:(u,v)=>u>.8||v<-.55?white23:ink23,neck:()=>white23,
  head:(u,v,w)=>Math.abs(w)<.34&&v>0||u>.62?white23:ink23,leg:(u,f)=>f>0?u<.2?ink23:white23:u<.62?ink23:white23,tip:u=>u>.74?white23:ink23,flap:ink23},
 {name:'Kira',kind:'Schäferhund',size:1.52,fluff:1.02,ear:'steh',tail:'busch',voice:.9,band:rgb23('#8a4fa0'),
  body:(u,v)=>blend23(rgb23('#a9743c'),rgb23('#2a2320'),clamp(v*1.6+.35,0,1)),neck:(u,v)=>blend23(rgb23('#b98247'),rgb23('#3a2c24'),clamp(v*1.3,0,1)),
  head:(u,v)=>u>.6?rgb23('#2b2421'):blend23(rgb23('#b67d42'),rgb23('#4a3627'),clamp(v,0,1)),leg:()=>rgb23('#b47f45'),tip:u=>blend23(rgb23('#6d4a2b'),rgb23('#201b19'),u),flap:rgb23('#33281f')},
 {name:'Nero',kind:'Brauner Labrador',size:1.42,fluff:1.04,ear:'hang',tail:'rute',voice:.95,band:rgb23('#e07b34'),
  body:(u,v)=>blend23(rgb23('#6b4024'),rgb23('#8a5a37'),clamp(-v,0,1)),neck:(u,v)=>blend23(rgb23('#6b4024'),rgb23('#8a5a37'),clamp(-v,0,1)),
  head:(u,v)=>blend23(rgb23('#6b4024'),rgb23('#8c5c39'),u*.6),leg:u=>blend23(rgb23('#6b4024'),rgb23('#7c4d2e'),u),tip:()=>rgb23('#6b4024'),flap:rgb23('#4d2c18')}
];
let out23=scratch,at23=0;
function corner23(p,n,c){
 const i=at23,b=out23;b[i]=p[0];b[i+1]=p[1];b[i+2]=p[2];b[i+3]=n[0];b[i+4]=n[1]+80;b[i+5]=n[2];b[i+6]=c[0];b[i+7]=c[1];b[i+8]=c[2];at23=i+9
}
const mix23=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const cross23=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit23=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]};
// A tube through rings {c centre, w half width, h half height}. `side` is the axis the width runs along.
function tube23(rings,n,side,paint,caps=3){
 const m=rings.length,P=[],N=[],C=[];
 for(let i=0;i<m;i++){
  const a=rings[Math.max(0,i-1)],b=rings[Math.min(m-1,i+1)],q=rings[i],axis=unit23([b.c[0]-a.c[0],b.c[1]-a.c[1],b.c[2]-a.c[2]]),across=q.side||side;
  const up=unit23(cross23(axis,across)),span=Math.hypot(b.c[0]-a.c[0],b.c[1]-a.c[1],b.c[2]-a.c[2])||1,slope=(b.w+b.h-a.w-a.h)/2/span;
  for(let j=0;j<n;j++){
   const t=j*TAU/n,cs=Math.cos(t),sn=Math.sin(t),x=q.w*cs,y=q.h*sn;
   P.push([q.c[0]+across[0]*x+up[0]*y,q.c[1]+across[1]*x+up[1]*y,q.c[2]+across[2]*x+up[2]*y]);
   const nx=cs/q.w,ny=sn/q.h,l=Math.hypot(nx,ny)||1;
   N.push(unit23([0,1,2].map(k=>(across[k]*nx+up[k]*ny)/l-axis[k]*slope)));C.push(paint(i/(m-1),sn,cs))
  }
 }
 const put=(i,j)=>{const k=i*n+j%n;corner23(P[k],N[k],C[k])};
 for(let i=1;i<m;i++)for(let j=0;j<n;j++){put(i-1,j);put(i-1,j+1);put(i,j);put(i,j);put(i-1,j+1);put(i,j+1)}
 for(const e of [0,1])if(caps&1<<e){
  const i=e?m-1:0,q=rings[i].c,o=rings[e?m-2:1].c,d=unit23([q[0]-o[0],q[1]-o[1],q[2]-o[2]]),r=Math.min(rings[i].w,rings[i].h)*.55,tip=[q[0]+d[0]*r,q[1]+d[1]*r,q[2]+d[2]*r],c=paint(e,0,0);
  for(let j=0;j<n;j++){corner23(tip,d,c);put(i,j);put(i,j+1)}
 }
}
function flat23(a,b,c,n,col){corner23(a,n,col);corner23(b,n,col);corner23(c,n,col)}
// Two links from a to b, bending towards `bend`.
function joint23(a,b,l1,l2,bend){
 const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],len=Math.min(l1+l2-.002,Math.hypot(d[0],d[1],d[2])||.01),u=unit23(d),x=(l1*l1-l2*l2+len*len)/(2*len),y=Math.sqrt(Math.max(0,l1*l1-x*x));
 const k=bend[0]*u[0]+bend[1]*u[1]+bend[2]*u[2],v=unit23([bend[0]-k*u[0],bend[1]-k*u[1],bend[2]-k*u[2]]);
 return [a[0]+u[0]*x+v[0]*y,a[1]+u[1]*x+v[1]*y,a[2]+u[2]*x+v[2]*y]
}
// Footfall order of walk, trot and gallop, as shares of one cycle: fore left, fore right, hind left, hind right.
const gaits23=[[.25,.75,0,.5],[0,.5,.5,0],[.52,.64,0,.12]];
function dogMesh23(target,start,d){
 out23=target;at23=start;
 const b=breeds23[d.breed],k=b.size,v=d.speed,run=clamp((v-4.6)/2,0,1),trot=clamp((v-1.5)/1,0,1),fluff=b.fluff;
 const cs=Math.cos(d.h),sn=Math.sin(d.h),tilt=(d.tilt||0)+(d.sit||0)*.62+run*.09*Math.sin(TAU*d.phase+.6),ct=Math.cos(tilt),st=Math.sin(tilt),R=[cs,0,sn],F=[sn*ct,st,-cs*ct],U=[-sn*st,ct,cs*st];
 const low=(d.sit||0)*.2+(d.lie||0)*.43,bob=(v>.1?.018*Math.cos(2*TAU*d.phase)*(1-run)+.05*run*Math.sin(TAU*d.phase):.006*Math.sin(d.time*3.2));
 const O=[d.x,d.y+(.6-low+bob+.02)*k,d.z],flex=run*.05*Math.cos(TAU*d.phase);
 const P=(s,y,r=0)=>[0,1,2].map(i=>O[i]+k*(F[i]*s+U[i]*(y-.6)+R[i]*r));
 const ring=(s,y,w,h)=>({c:P(s,y),w:w*k*fluff,h:h*k*fluff});
 tube23([ring(-.53,.65+flex*.4,.085,.095),ring(-.46,.635+flex*.6,.145,.165),ring(-.32,.625+flex,.168,.182),ring(-.12,.61+flex*1.4,.158,.176),ring(.09,.585+flex*.8,.182,.218),ring(.28,.585,.184,.232),ring(.4,.625,.158,.205),ring(.475,.675,.122,.155)],10,R,b.body);
 // Neck and head turn towards what the dog looks at.
 const look=d.look||0,nod=d.nod||0,turn=(p,q)=>{const a=d.h+look*q,c=Math.cos(p),s=Math.sin(p);return [Math.sin(a)*c,s,-Math.cos(a)*c]};
 const N0=P(.38,.7),nd=turn(.95+nod*.8-run*.45+tilt*.3,.45),H=[0,1,2].map(i=>N0[i]+nd[i]*.29*k),hf=turn(nod*.9-.06,1),hs=[Math.cos(d.h+look),0,Math.sin(d.h+look)],hu=cross23(hs,hf).map(q=>q);
 if(hu[1]<0)for(let i=0;i<3;i++)hu[i]*=-1;
 const Q=(s,y,r=0)=>[0,1,2].map(i=>H[i]+k*(hf[i]*s+hu[i]*y+hs[i]*r)),head=(s,y,w,h)=>({c:Q(s,y),w:w*k,h:h*k});
 tube23([{c:P(.33,.655),w:.15*k*fluff,h:.185*k*fluff},{c:mix23(N0,H,.42),w:.132*k*fluff,h:.15*k*fluff},{c:mix23(N0,H,.9),w:.115*k*fluff,h:.125*k*fluff}],9,R,b.neck,0);
 tube23([{c:mix23(N0,H,.46),w:.142*k*fluff,h:.16*k*fluff},{c:mix23(N0,H,.6),w:.136*k*fluff,h:.152*k*fluff}],9,R,()=>b.band,0);
 tube23([head(-.13,.02,.082,.088),head(-.05,.035,.138,.134),head(.05,.036,.14,.13),head(.125,.012,.112,.1),head(.175,-.018,.08,.074),head(.27,-.028,.07,.062),head(.325,-.022,.05,.046)],9,hs,b.head);
 tube23([head(.312,.008,.04,.031),head(.352,.006,.034,.027)],6,hs,()=>nose23);
 // Lower jaw and tongue.
 const open=d.jaw||0,J=(s,r,y=0)=>Q(.1+s*Math.cos(open),-.078-s*Math.sin(open)+y,r);
 tube23([{c:J(0,0),w:.066*k,h:.03*k},{c:J(.1,0),w:.056*k,h:.024*k},{c:J(.19,0),w:.038*k,h:.017*k}],6,hs,(u,q)=>q>.3?tongue23:blend23(b.head(.5,-1,1),ink23,.12));
 if(open>.12){const a=J(.07,-.034,.026),c=J(.07,.034,.026),e=J(.22+.06*open,.03,-.02-.09*open),g=J(.22+.06*open,-.03,-.02-.09*open);flat23(a,c,e,hu,tongue23);flat23(a,e,g,hu,tongue23)}
 for(const r of [-1,1]){
  // Eye with a light point, ear by breed.
  const e=Q(.125,.062,r*.078),z=.026*k,nrm=unit23([0,1,2].map(i=>hf[i]*.55+hs[i]*r*.75+hu[i]*.3)),ea=unit23(cross23(nrm,hu)),eb=cross23(ea,nrm);
  const at=(a,c,l=0)=>[0,1,2].map(i=>e[i]+nrm[i]*(.008*k+l)+ea[i]*a+eb[i]*c);
  if(d.blink)flat23(at(-z,0),at(z,0),at(0,-z*.4),nrm,ink23);
  else{for(let j=0;j<6;j++)flat23(at(0,0,.006*k),at(z*Math.cos(j*PI/3),z*Math.sin(j*PI/3)),at(z*Math.cos((j+1)*PI/3),z*Math.sin((j+1)*PI/3)),nrm,j%2?ink23:rgb23('#2b1a10'));flat23(at(-z*.1,z*.2,.009*k),at(z*.4,z*.25,.009*k),at(z*.15,z*.65,.009*k),nrm,white23)}
  const up=d.alert||0,flapY=b.ear==='steh'?1:b.ear==='knick'?.62:-1+.55*up,flap=.13+(b.ear==='hang'?.04:0),swing=(run*.05+trot*.02)*Math.sin(2*TAU*d.phase);
  const f=Q(.055,.125,r*.085),g=Q(-.065,.11,r*.112),tip=Q(-.01+(b.ear==='knick'?.06:0)+.03*up,.115+flap*flapY+swing,r*(b.ear==='hang'?.175-.012*flapY:.108)),mid=Q(.012,.128+flap*.35*Math.max(flapY,.1),r*(b.ear==='hang'?.18:.125)),on=hs.map((q,i)=>q*r*.9+hu[i]*.3),inner=on.map(q=>-q);
  flat23(f,mid,g,on,b.flap);flat23(f,mid,tip,on,b.flap);flat23(g,mid,tip,on,b.flap);flat23(f,g,tip,inner,b.ear==='steh'?tongue23:b.flap)
 }
 // Legs. The planted paw moves back exactly as fast as the ground, so it does not slide.
 const rate=d.rate||1,duty=lerp(lerp(.62,.48,trot),.3,run),stride=Math.min(.62,v*duty/Math.max(.1,rate)/k);
 for(let i=0;i<4;i++){
  const fore=i<2,side=i%2?1:-1,g=gaits23,q=(d.phase+lerp(lerp(g[0][i],g[1][i],trot),g[2][i],run))%1,stand=q<duty||v<.08,w=v<.08?.5:stand?q/duty:(q-duty)/(1-duty);
  let s=(fore?.33:-.37)+(v<.08?0:stride*(stand?.5-w:-.5*Math.cos(PI*w)))*1,lift=stand?0:Math.sin(PI*w)*(.07+.1*run+.02*trot);
  if(d.air){s=(fore?.33:-.37)+(fore?.2:-.22);lift=.12}
  if(!fore&&d.sit)s=lerp(s,.02,d.sit);
  if(d.lie)s=lerp(s,fore?.6:-.16,d.lie);
  if(d.dig&&i===0)s+=.1+.05*Math.sin(d.time*13);
  const sx=side*(.1+(d.sit&&!fore?.06*d.sit:0)+(d.lie&&!fore?.08*d.lie:0)),X=d.x+k*(sn*s+cs*sx),Z=d.z+k*(-cs*s+sn*sx),gy=d.air?d.y:clamp(floorAt(X,Z),d.y-.3*k,d.y+.3*k);
  const foot=[X,gy+k*(.035+lift),Z],hip=fore?P(.33,.55,side*.1):P(-.4,.6,side*.105),curl=lift*(fore?1.2:.8);
  const wrist=[foot[0]-k*sn*((fore?.015:.085)+curl*.8),foot[1]+k*(fore?.11:.17),foot[2]+k*cs*((fore?.015:.085)+curl*.8)];
  const bend=fore?[-sn,.1,cs]:[sn,.1,-cs],knee=joint23(hip,wrist,(fore?.25:.27)*k,(fore?.26:.25)*k,bend),paint=u=>b.leg(u,fore?1:0),th=(fore?.074:.1)*k*fluff;
  tube23([{c:mix23(hip,P(fore?.33:-.38,.66,side*.06),.7),w:th*.9,h:th*1.25},{c:mix23(hip,knee,.45),w:th*.86,h:th*1.15},{c:knee,w:.058*k*fluff,h:.068*k*fluff},{c:wrist,w:.043*k,h:.046*k},{c:[foot[0]-k*sn*.012,foot[1]+.012*k,foot[2]+k*cs*.012],w:.045*k,h:.047*k}],6,R,paint,0);
  const toe=stand||d.lie?0:-.5,T=(l,y)=>[foot[0]+k*sn*l,foot[1]+k*(y+l*toe),foot[2]-k*cs*l],pc=b.leg(1,fore?1:0);
  tube23([{c:T(-.05,.006),w:.04*k,h:.03*k},{c:T(.01,.012),w:.06*k,h:.046*k},{c:T(.072,.002),w:.054*k,h:.034*k}],6,R,()=>pc)
 }
 // Tail: how it is carried and how it wags says how the dog feels.
 const mood=d.mood||0,wag=d.wag||0,pts=[];let c=P(-.55,.665),a=b.tail==='ringel'?1.15:.1+mood*.95-run*.1,yawT=0;const thick=b.tail==='busch'?1.5:b.tail==='ringel'?1.1:.8;
 for(let i=0;i<7;i++){
  const u=i/6;pts.push({c,w:k*thick*(.022+.034*Math.sin(PI*Math.min(1,.18+u*.78))),h:k*thick*(.022+.034*Math.sin(PI*Math.min(1,.18+u*.78)))});
  yawT=wag*.55*Math.sin(d.time*(9+4*wag)-u*1.4);a+=b.tail==='ringel'?.62:(mood>.4?.12:-.05);
  const h=d.h+yawT,l=.078*k;c=[c[0]-Math.sin(h)*Math.cos(a)*l,c[1]+Math.sin(a)*l,c[2]+Math.cos(h)*Math.cos(a)*l]
 }
 tube23(pts,6,R,u=>b.tip(u));
 return at23
}
