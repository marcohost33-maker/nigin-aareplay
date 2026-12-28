// Shared scene and camera, optional CPU colour and inverse-depth buffers.
// No game state lives in this renderer.
const softCanvas=$('softView');
let renderer=cpuOnly?'cpu':'auto',softOn=false,autoSlow=false,lateFrames=0,renderSwaps=0,cpuFailure=false;
const preferLight=()=>renderer==='light'||renderer==='auto'&&S.quality<1.3;
const renderStatus=()=>cpuOnly||softOn?'cpu':xa25Active?'light':'full';
function updateMode(){
 const note=cpuOnly?'CPU-Ansicht aktiv. WebGL steht hier nicht zur Verfügung.':cpuFailure?'CPU nicht verfügbar. WebGL bleibt aktiv.':renderer==='cpu'?'Direkte 3D-Ansicht mit vereinfachter Beleuchtung.':renderer==='auto'?(autoSlow?'CPU aktiv nach langen Bildpausen.':'Leicht, bei Ultra mit allen Details. Bei langen Pausen übernimmt die CPU.'):renderer==='light'?(xa25Failed?'Detail aktiv. Leicht ist nicht verfügbar.':'Einfachere Oberflächen und Spiegelungen.'):'Alle Materialien und Lichteffekte.';
 label('apRenderInfo',note)
}
$('apRenderer').onchange=e=>{
 if(cpuOnly){e.target.value='cpu';return}
 renderer=e.target.value;autoSlow=false;lateFrames=0;renderSwaps=0;
 resetTimes();updateMode();label('apPerf','Die neue Einstellung gilt ab dem nächsten Bild.')
};
const cpuStats={hits:0,misses:0,bytes:0,groups:0,omitted:0,submitted:0};
let bypassCache=false,reference10=false;
const softDraw=(()=>{
 let base=null,prev=null;
 function matches(key){
  return prev&&prev.length===key.length&&key.every((v,i)=>Object.is(v,prev[i]))
 }
 let ctx=null,pixels,depth,frame,W=0,H=0,HW,HH,vp,eye,day,weather,tintR,tintG,tintB;
 const near=.09,cutA=new Float64Array(12),cutB=new Float64Array(12);
 let cells=null,links,tones,kind,rendered=0,veiled18=false;
 const gust=new Float32Array(1024);
 const pack=(r,g,b)=>0xff000000|(Math.min(255,Math.max(0,b))<<16)|(Math.min(255,Math.max(0,g))<<8)|Math.min(255,Math.max(0,r));
 function shade(a,i,m){
  let nx=a[i+3],ny=a[i+4]-4*m,nz=a[i+5];
  if(ny<0&&(m===5||m===6||m===1)){nx=-nx;ny=-ny;nz=-nz}
  let sun=-.36*nx+.795*ny+.486*nz;
  let light=.58+.51*Math.max(0,sun);
  let r=a[i+6],g=a[i+7],b=a[i+8];
  if(m===2){light=.63+.34*Math.abs(sun);r*=.91;g*=1.13;b*=.94}
  if(m===5){light*=.82;r*=.87;g*=1.04;b*=.96}
  if(m===7){r*=1.01;g*=.95;b*=.85}
  if(m===10){light*=.87;r*=1.1}
  if(m===11){r=.28;g=.48;b=.54}
  if(m===20){light=.59+.49*Math.max(sun,0)+.08*ny}
  return pack(r*light*255,g*light*255,b*light*255)
 }
 function build(){
  const cellMap=new Map(),a=master,N=r94bAltStart/3;
  links=new Int32Array(N);tones=new Uint32Array(N);kind=new Uint8Array(N);
  for(const group of spatialChunks){
   if(group.start>=r94bAltStart||group.lod==='high'||['room','fit','skin'].includes(group.group))continue;
   const stop=(group.start+group.count)*9;
   for(let i=group.start*9;i<stop;i+=27){
    const m=Math.floor((a[i+4]+1.00001)*.25);if(m>21||m===9)continue;
    let tier=m===3||m===4?1:m===2||m===10?2:0;
    const gx=Math.floor((a[i]+a[i+9]+a[i+18])/18),gz=Math.floor((a[i+2]+a[i+11]+a[i+20])/18);
    const id=(gx*8192+gz)*4+tier;
    let box=cellMap.get(id);
    if(!box)cellMap.set(id,box={head:-1,count:0,tier,min:[1e6,1e6,1e6],max:[-1e6,-1e6,-1e6]});
    for(let j=i;j<i+27;j+=9)for(let k=0;k<3;k++){
     let p=a[j+k];if(p<box.min[k])box.min[k]=p;if(p>box.max[k])box.max[k]=p
    }
    box.count++;const t=i/27;links[t]=box.head;box.head=t;tones[t]=shade(a,i,m);kind[t]=m
   }
  }
  cells=Array.from(cellMap.values());
  // Preserve the exact order of the linked lists and parent distance bands.
  // The leaves are only used to reject groups fully outside a side plane.
  for(const b of cells){
   for(let k=0;k<3;k++){b.min[k]-=.7;b.max[k]+=.7}
   if(b.count<=32)continue;
   let leaf=null;
   for(let t=b.head;t>=0;t=links[t]){
    if(!leaf||leaf.count===32){
     leaf={head:t,count:0,min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
     (b.leaves??=[]).push(leaf);cpuStats.groups++
    }
    leaf.count++;
    const margin=kind[t]===2?.151:kind[t]===3||kind[t]===4?.241:.001;
    for(let i=t*27;i<t*27+27;i+=9){
     let x=a[i],y=a[i+1],z=a[i+2],l=leaf.min,h=leaf.max;
     if(x-margin<l[0])l[0]=x-margin;if(x+margin>h[0])h[0]=x+margin;
     if(y<l[1])l[1]=y;if(y>h[1])h[1]=y;
     if(z<l[2])l[2]=z;if(z>h[2])h[2]=z
    }
   }
  }
 }
 function visible10(planes,b){
  const l=b.min,h=b.max;
  for(let i=0;i<4;i++){
   const p=planes[i];
   if(p[0]*(p[0]<0?l[0]:h[0])+p[1]*(p[1]<0?l[1]:h[1])+p[2]*(p[2]<0?l[2]:h[2])+p[3]<-.0001)return false
  }
  return true
 }
 function fill(x0,y0,w0,x1,y1,w1,x2,y2,w2,col){
  let a=1/w0,b=1/w1,c=1/w2;
  x0=HW*(1+x0*a);y0=HH*(1-y0*a);
  x1=HW*(1+x1*b);y1=HH*(1-y1*b);
  x2=HW*(1+x2*c);y2=HH*(1-y2*c);
  let xl=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),xr=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)-.5));
  if(xl>xr)return;
  let ya=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),yb=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)-.5));
  if(ya>yb)return;
  const dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0,area=dx*ey-dy*ex;
  if(Math.abs(area)<1e-10)return;
  const dzx=((b-a)*ey-(c-a)*dy)/area,dzy=(dx*(c-a)-ex*(b-a))/area;
  // Scan rows through pixel centres, interpolating reciprocal view depth.
  if(y0>y1){let t=x0;x0=x1;x1=t;t=y0;y0=y1;y1=t;a=b}
  if(y0>y2){let t=x0;x0=x2;x2=t;t=y0;y0=y2;y2=t;a=c}
  if(y1>y2){let t=x1;x1=x2;x2=t;t=y1;y1=y2;y2=t}
  const long=(x2-x0)/(y2-y0),lo=(x1-x0)/(y1-y0||1),hi=(x2-x1)/(y2-y1||1);
  for(let y=ya;y<=yb;y++){
   let py=y+.5,h=py-y0,l=x0+long*h,r=py<y1?x0+lo*h:x1+hi*(py-y1);
   let left=Math.max(xl,Math.ceil(Math.min(l,r)-.500001)),right=Math.min(xr,Math.floor(Math.max(l,r)-.499999));
   let z=a+(left+.5-x0)*dzx+h*dzy;
   for(let n=y*W+left,end=y*W+right;n<=end;n++,z+=dzx){
    if(z>depth[n]){depth[n]=z;pixels[n]=col;tags[n]=tag}
   }
  }
 }
 function clip(x,y,w,u,v,t,l,h,s,col){
  let a=cutA,b=cutB,n=0;
  a[0]=x;a[1]=y;a[2]=w;a[3]=u;a[4]=v;a[5]=t;a[6]=l;a[7]=h;a[8]=s;
  for(let j=6,i=0;i<9;j=i,i+=3){
   const A=a[j+2]>=near,B=a[i+2]>=near;
   if(A!==B){
    let f=(near-a[j+2])/(a[i+2]-a[j+2]);b[n++]=a[j]+f*(a[i]-a[j]);b[n++]=a[j+1]+f*(a[i+1]-a[j+1]);b[n++]=near
   }
   if(B){b[n++]=a[i];b[n++]=a[i+1];b[n++]=a[i+2]}
  }
  for(let i=6;i<n;i+=3)fill(b[0],b[1],b[2],b[i-3],b[i-2],b[i-1],b[i],b[i+1],b[i+2],col)
 }
 function face(a,i,j,k,rgb,m){
  const f=vp;
  let X=a[i],Y=a[i+1],Z=a[i+2],U=a[j],V=a[j+1],T=a[j+2],L=a[k],H=a[k+1],Q=a[k+2];
  if(veiled18&&(m===2||m===10)&&a===master&&hidden18(X,Y,Z,U,V,T,L,H,Q,m===10))return;
  if(m===2&&a===master){
   // Closed crown meshes have outward winding. Reject back faces of
   // those local canopies only. Double-sided blades and bark are retained.
   const ax=U-X,ay=V-Y,az=T-Z,bx=L-X,by=H-Y,bz=Q-Z;
   if((ay*bz-az*by)*(eye[0]-X)+(az*bx-ax*bz)*(eye[1]-Y)+(ax*by-ay*bx)*(eye[2]-Z)<0)return
  }
  if((m===2||m===3||m===4)&&weather){
   const factor=weather*(m===2?.15:.24);
   if(m===2||a[i+4]>14)X+=factor*gust[(Math.floor(X*29.335+Z*48.892))&1023];
   if(m===2||a[j+4]>14)U+=factor*gust[(Math.floor(U*29.335+T*48.892))&1023];
   if(m===2||a[k+4]>14)L+=factor*gust[(Math.floor(L*29.335+Q*48.892))&1023]
  }
  const w=X*f[3]+Y*f[7]+Z*f[11]+f[15],t=U*f[3]+V*f[7]+T*f[11]+f[15],s=L*f[3]+H*f[7]+Q*f[11]+f[15];
  if(w<near&&s<near&&t<near)return;
  const x=X*f[0]+Y*f[4]+Z*f[8]+f[12],u=U*f[0]+V*f[4]+T*f[8]+f[12],l=L*f[0]+H*f[4]+Q*f[8]+f[12];
  if((x<-w&&u<-t&&l<-s)||(x>w&&u>t&&l>s))return;
  const y=X*f[1]+Y*f[5]+Z*f[9]+f[13],v=U*f[1]+V*f[5]+T*f[9]+f[13],h=L*f[1]+H*f[5]+Q*f[9]+f[13];
  if((y<-w&&v<-t&&h<-s)||(y>w&&v>t&&h>s))return;
  let d=(w+t+s)/3,r=rgb&255,g=(rgb>>8)&255,b=(rgb>>16)&255;
  if(m===1){r=24;g=157;b=159}
  let fog=Math.min(.84,Math.max(0,(d-32)*.0027)),gain=1-fog;
  const col=pack((r*gain+fog*174)*tintR,(g*gain+fog*205)*tintG,(b*gain+fog*220)*tintB);
  tag=m===5||m===7||m===1?m:0;rendered++;
  if(w<near||s<near||t<near)clip(x,y,w,u,v,t,l,h,s,col);
  else fill(x,y,w,u,v,t,l,h,s,col)
 }
 function horizon(cam){
  let axis=norm(sub(cam.tgt,cam.ey)),angle=Math.atan2(axis[0],-axis[2]);
  const f=.554309*2/H,slope=axis[1]/Math.sqrt(Math.max(.001,1-axis[1]*axis[1]));
  const mid=HH+slope/f;
  for(let y=0;y<H;y++){
   let t=Math.min(1,Math.max(0,(mid-y)*f*1.7));
   pixels.fill(pack((215-128*t)*tintR,(232-62*t)*tintG,(227-12*t)*tintB),y*W,(y+1)*W)
  }
  for(let x=0;x<W;x++){
   let a=angle+Math.atan((x-HW)*f);
   let ridge=.16+.034*Math.sin(19*a)+.025*Math.sin(45*a)+.008*Math.sin(135*a),hills=.072+.018*Math.sin(a*27)+.007*Math.sin(103*a);
   const scale=Math.hypot(1,(x-HW)*f)/f;
   const high=Math.floor(mid-ridge*scale),low=Math.floor(mid-hills*scale),end=Math.min(H,Math.ceil(mid+.18*scale));
   for(let y=Math.max(0,high);y<end;y++){
    let k=y<low?(y<mid-.169*scale+3*Math.sin(a*164)?225:146+14*Math.sin(a*37+(y-high)*.09)+.12*(y-high)):102+7*Math.sin(67*a-y*.16)+.31*(y-low);
    pixels[y*W+x]=pack(k*tintR,(k+(k>200?7:37))*tintG,(k+(k>200?6:44))*tintB)
   }
  }
 }
  const grain=new Float32Array(256*256),ripples=new Float32Array(256*256);
 let ready=false,tag=0,tags;
 function surface(cam){
  if(!ready){
   for(let i=0;i<65536;i++){
    const x=(i&255)*Math.PI/128,y=(i>>8)*Math.PI/128;
    const g=Math.sin(2*x+1.2*Math.sin(4*y))+Math.cos(3*y-1.52*Math.sin(5*x))+.38*Math.sin(12*x+2*Math.cos(11*y));
    let hash=Math.imul(i^32317,0x45d9f3b);hash=Math.imul(hash^(hash>>>16),0x45d9f3b);
    const fleck=((hash^(hash>>>16))&255)/255-.5;
    grain[i]=.92+.14*clamp(g,-1,1)+.17*fleck+.037*Math.cos(27*x+17*y);
    const wave=Math.sin(8*y+2*Math.cos(x*3))+Math.sin(3*x+16*y+Math.cos(y*6));
    ripples[i]=wave*9+Math.max(0,wave-1.64)*184
   }
   ready=true
  }
  const forward=norm(sub(cam.tgt,eye)),right=norm(cross(forward,[0,1,0])),up=cross(right,forward);
  const pitch=.554309051/HH,xStep=right[0]*pitch,zStep=right[2]*pitch,phase=S.time*10;
  const cs=Math.cos(hero.h),sn=Math.sin(hero.h);
  const shadow=.57*(1-.88*clamp((hero.y-floorAt(hero.x,hero.z))/1.55,0,1));
  for(let y=0;y<H;y++){
   const v=(HH-y-.5)*pitch,baseX=forward[0]+v*up[0],baseZ=forward[2]+v*up[2];
   for(let x=0,i=y*W;x<W;x++,i++){
    const m=tags[i];if(!m)continue;
    const d=1/depth[i];if(d>190)continue;
    const X=eye[0]+d*(baseX+(x+.5-HW)*xStep),Z=eye[2]+d*(baseZ+(x+.5-HW)*zStep);
    const p=pixels[i];
    let gain=1,shine=0;
    if(m===1){
     const j=(Math.floor(X*7)&255)+((Math.floor(Z*13+phase)&255)<<8);
     shine=ripples[j]*tintG*(1-d/195)
    }else{
     const j=(Math.floor(X*22)&255)+((Math.floor(Z*22)&255)<<8);
     gain=1+(grain[j]-1)*Math.max(0,1-d/61);
     const u=X-hero.x,t=Z-hero.z,axis=u*sn-t*cs,fall=1-(u*u+t*t-.75*axis*axis)*3.4;
     if(fall>0)gain*=1-shadow*fall*fall
    }
    pixels[i]=pack((p&255)*gain+shine,((p>>8)&255)*gain+shine,((p>>16)&255)*gain+shine)
   }
  }
 }
 const queue11=[];
 function scene(cam){
  const measure=!!trial10||!!window.__AP_TEST__,start=measure?performance.now():0;
  let select=0,fill=0;
  if(!ctx)ctx=softCanvas.getContext('2d',{alpha:false,willReadFrequently:true});
  if(!ctx)throw Error('CPU_CANVAS');
  const scale=Math.min(1,Math.sqrt(950000/(c.width*c.height)));
  let w=Math.max(1,Math.round(c.width*scale)),h=Math.max(1,Math.round(c.height*scale));
  if(!frame||W!==w||H!==h){
   softCanvas.width=W=w;softCanvas.height=H=h;HW=w/2;HH=h/2;
   tags=new Uint8Array(W*H);depth=new Float32Array(W*H);frame=ctx.createImageData(W,H);pixels=new Uint32Array(frame.data.buffer)
  }
  if(!cells)build();
  eye=cam.ey;vp=cam.mat;day=S.day;weather=S.motionPaused?0:S.wind;
  tintR=[1,1.03,.48][day];tintG=[1,.83,.58][day];tintB=[1,.67,.77][day];
  if(weather)for(let i=0;i<1024;i++)gust[i]=Math.sin(i*.006135923+S.time);
  // Only reuse static colour/depth/material before water, contact shadows and life.
  // Two equal views first, so walking does not allocate a new bitmap every frame.
  veiled18=veil18.leaves>0||veil18.bark>0;
  const key=weather||bypassCache?null:[W,H,day,veil18.leaves,veil18.bark,...eye,...cam.tgt,...vp];
  const same=key&&matches(key);prev=key;
  if(!same){base=null;cpuStats.bytes=0}
  if(base){
   cpuStats.hits++;pixels.set(base.p);depth.set(base.d);tags.set(base.t);rendered=base.faces
  }else{
   cpuStats.misses++;
   rendered=0;horizon(cam);depth.fill(0);tags.fill(0);
  let used=0;
  const before=measure?performance.now():0;
  const planes=frustumPlanes(vp),a=master;
  let submitted=0,omitted=0;
  for(const box of cells){
   const dx=Math.max(0,box.min[0]-eye[0],eye[0]-box.max[0]),dz=Math.max(0,box.min[2]-eye[2],eye[2]-box.max[2]);
   const range=box.tier===1?24:box.tier===2?130:390;
   if(dx*dx+dz*dz>range*range||!aabbIntersects(planes,box))continue;
   if(!reference10&&box.leaves){
    for(const leaf of box.leaves){
     if(!visible10(planes,leaf)){omitted+=leaf.count;continue}
     submitted+=leaf.count;
     queue11[used++]=leaf
    }
    continue
   }
   submitted+=box.count;queue11[used++]=box
  }
  const split=measure?performance.now():0;
  for(let k=0;k<used;k++){
   const item=queue11[k];
   if(item.tier===undefined){
     for(let t=item.head,n=item.count;n>0;n--,t=links[t]){
      const i=t*27;face(a,i,i+9,i+18,tones[t],kind[t])
     }
   }else for(let t=item.head;t>=0;t=links[t]){
    const i=t*27;face(a,i,i+9,i+18,tones[t],kind[t])
   }
  }
  if(measure){select=split-before;fill=performance.now()-split}
   cpuStats.omitted=omitted;cpuStats.submitted=submitted;
   if(same){
    base={p:pixels.slice(),d:depth.slice(),t:tags.slice(),faces:rendered};
    cpuStats.bytes=pixels.byteLength+depth.byteLength+tags.byteLength
   }
  }
  const water=measure?performance.now():0;
  surface(cam);
  const actors=measure?performance.now():0;
  const dyn=r100LifeCombine(mesh(true),cam),{ids,length}=layout();
  for(let j=0;j<length;j+=3){
   const k=ids[j]*9,m=Math.floor((dyn[k+4]+1.00001)*.25);
   face(dyn,k,ids[j+1]*9,ids[j+2]*9,shade(dyn,k,m),m)
  }
  let i=meshEnd*9;
  for(;i+26<dyn.length;i+=27){
   const m=Math.floor((dyn[i+4]+1.00001)*.25);
   face(dyn,i,i+9,i+18,shade(dyn,i,m),m)
  }
  const copy=measure?performance.now():0;
  ctx.putImageData(frame,0,0);
  if(measure)phases11=[Math.max(0,water-start-select-fill),select,fill,actors-water,copy-actors,performance.now()-copy];
  return rendered
 }
 return scene
})();
let lastSoftFaces=0;
function software(camera,elapsed){
 if(renderer==='auto'&&!photo&&!autoSlow&&elapsed>0){
  lateFrames=elapsed>.18?lateFrames+1:0;
  if(lateFrames>=3){autoSlow=true;renderSwaps++;tip('CPU-Ansicht aktiv · Grafikmodus im Menü',2.1)}
 }
 const want=renderer==='cpu'||renderer==='auto'&&autoSlow;
 let painted=false;
 if(want&&!cpuFailure){
  try{lastSoftFaces=softDraw(camera);painted=true}
  catch(e){cpuFailure=true;updateMode();if(cpuOnly||window.__AP_TEST__)throw e}
 }
 if(softOn!==painted){softOn=painted;softCanvas.hidden=!painted}
 if(!painted)lastSoftFaces=0;return painted
}
if(cpuOnly){
 const choose=$('apRenderer');choose.value='cpu';choose.disabled=true;updateMode()
}
