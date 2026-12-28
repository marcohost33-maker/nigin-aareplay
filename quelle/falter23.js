// Butterflies to chase. They flutter in short bursts, settle on flowers, flee from anything that comes running
// and tire after a few seconds. Caught ones fly along until they are safe: in a hiding place or high up they go into the book.
const kinds23=[
 {name:'Zitronenfalter',a:'#f6e94b',b:'#f2c93a',edge:'#e9dc3a',dot:'#f08a24'},
 {name:'Kleiner Fuchs',a:'#ee7a22',b:'#d9601a',edge:'#2a1d18',dot:'#5b8fd6'},
 {name:'Tagpfauenauge',a:'#b8402a',b:'#a8361f',edge:'#5a3a2c',dot:'#7fb4ea'},
 {name:'Schwalbenschwanz',a:'#f7e79a',b:'#f3dd7c',edge:'#1d1b22',dot:'#3c78c8'},
 {name:'Bläuling',a:'#6aa8f2',b:'#5a93e4',edge:'#ffffff',dot:'#2d4f96'},
 {name:'Aurorafalter',a:'#fbf8ee',b:'#efece0',edge:'#f58a1f',dot:'#7d8f5a'}
].map(k=>({...k,a:rgb23(k.a),b:rgb23(k.b),edge:rgb23(k.edge),dot:rgb23(k.dot)}));
const swarms23=[[-79,160,0,1],[-58,190,2,5],[7,-46,3,4],[34,92,0,2],[-210,250,1,5],[128,112,4,0],[250,-256,2,3],[-304,-134,5,4]];
const book23=[0,0,0,0,0,0];let bag23=[],free23fly=[],prey23=null;
const flies23=swarms23.flatMap(([x,z,p,q],s)=>[0,1,2].map(i=>{
 const f=free23(x+3*Math.cos(i*2.1),z+3*Math.sin(i*2.1));
 return {s,kind:i===2?q:p,hx:x,hz:z,x:f.x,z:f.z,y:floorAt(f.x,f.z)+1,h:i*2,vx:0,vy:0,vz:0,tx:f.x,ty:1,tz:f.z,t:dice23(),rest:0,zest:1,wing:dice23()*6,gone:0,still:0,seed:dice23()*9}
}));
const mouth23=()=>[hero.x+Math.sin(hero.h)*.62,hero.y+.72,hero.z-Math.cos(hero.h)*.62];
function flyStep23(b,dt){
 if(b.gone>0){if((b.gone-=dt)<=0){const f=free23(b.hx+5*(dice23()-.5),b.hz+5*(dice23()-.5));b.x=f.x;b.z=f.z;b.y=floorAt(f.x,f.z)+3;b.zest=1;b.rest=0}return}
 const dx=b.x-hero.x,dz=b.z-hero.z,q=Math.hypot(dx,dz);if(q>62)return;
 const ground=floorAt(b.x,b.z),scare=(prey23===b?0:hero.sneak||hero.rest?1.15:hero.speed<.3?1.5:hero.speed<5?3:5)*(has25('samt')?.6:1);
 b.t-=dt;
 const flee=q<scare&&b.zest>.12;
 if(flee){b.rest=0;b.zest=Math.max(0,b.zest-dt*.3)}else if(q>6)b.zest=Math.min(1,b.zest+dt*.14);
 if(b.rest>0){
  b.rest-=dt;b.vx=b.vy=b.vz=0;b.y+=(ground+.34-b.y)*Math.min(1,dt*5);b.wing+=dt*2.2;b.still=Math.min(1,b.still+dt*3);return
 }
 b.still=Math.max(0,b.still-dt*6);
 if(flee){if(b.t<=0||!b.away){const l=q||1,a=Math.atan2(dz/l,dx/l)+(dice23()-.5)*1.5;b.tx=b.x+5*Math.cos(a);b.tz=b.z+5*Math.sin(a);b.ty=1.2+.75*dice23();b.t=.45+.4*dice23();b.away=true}}
 else if(b.t<=0||Math.hypot(b.tx-b.x,b.tz-b.z)<.35){
  b.away=false;const a=dice23()*TAU,r=6.5*Math.sqrt(dice23());b.tx=b.hx+r*Math.cos(a);b.tz=b.hz+r*Math.sin(a);b.ty=.55+.9*dice23();b.t=1.6+2.6*dice23();
  if(q>3.4&&dice23()<.24)b.rest=3+4*dice23()
 }
 // Never far from its flowers, and round obstacles.
 const out=Math.hypot(b.x-b.hx,b.z-b.hz);if(out>17){b.tx=b.hx;b.tz=b.hz}
 if(blocked13(b.x+b.vx*.4,b.z+b.vz*.4,.1)){b.tx=b.hx;b.tz=b.hz;b.ty=2.2}
 const ax=b.tx-b.x,az=b.tz-b.z,l=Math.hypot(ax,az)||1,tired=b.zest<.2,v=flee?3.7:tired?1.05:1.35;
 // Bursts and drops: this zigzag is what makes them hard to follow.
 const j=clock*7+b.seed,wob=flee?1.5:1;
 const wx=ax/l*v+wob*(.8*Math.sin(j)+.55*Math.sin(j*1.73+2)),wz=az/l*v+wob*(.8*Math.cos(j*1.13+1)+.55*Math.sin(j*2.1)),high=ground+(tired?Math.min(b.ty,.85):b.ty);
 const wy=clamp((high-b.y)*2.2,-1.6,1.9)+.85*Math.sin(j*1.9);
 const k=1-Math.exp(-dt*6);b.vx+=(wx-b.vx)*k;b.vy+=(wy-b.vy)*k;b.vz+=(wz-b.vz)*k;
 b.x+=b.vx*dt;b.y=Math.max(ground+.25,b.y+b.vy*dt);b.z+=b.vz*dt;
 const turn=wrap(Math.atan2(b.vx,-b.vz)-b.h);b.h=wrap(b.h+turn*Math.min(1,dt*7));b.wing+=dt*(24+6*Math.sin(j*.7))
}
function catch23(b){
 b.gone=26+14*dice23();if(prey23===b)prey23=null;
 bag23.push({kind:b.kind,x:b.x,y:b.y,z:b.z,a:dice23()*6});chime23(bag23.length);buzz23(16);
 tip(kinds23[b.kind].name+' gefangen! '+(bag23.length===1?'Bring ihn in ein Versteck oder nach oben, dann steht er im Falterbuch.':bag23.length+' fliegen mit dir.'),bag23.length===1?3.2:1.6)
}
function lose23(){const b=bag23.pop();if(b)free23fly.push({...b,t:0,vx:2*(dice23()-.5),vz:2*(dice23()-.5)})}
// The one in front within a leap, for the button label and the aim.
function reach23(){
 if(hero.trunk||climb||hero.perch)return null;let best=null,d=me25().spot;
 for(const b of flies23){
  if(b.gone>0)continue;const dx=b.x-hero.x,dz=b.z-hero.z,q=Math.hypot(dx,dz),y=b.y-hero.y;
  if(q<d&&y>-.4&&y<2.7&&(q<1||Math.abs(wrap(Math.atan2(dx,-dz)-hero.h))<1)){d=q;best=b}
 }
 return best
}
// A leap with a butterfly in reach bends towards it, the rest is timing.
function chase23(dt){
 if(!prey23)return;
 if(!hero.air||prey23.gone>0){prey23=null;return}
 const b=prey23,[mx,,mz]=mouth23(),dx=b.x-mx,dz=b.z-mz,q=Math.hypot(dx,dz);if(q>4.6)return;
 const v=Math.min(6.6,q/.22),k=1-Math.exp(-dt*11);hero.mx+=(dx/(q||1)*v-hero.mx)*k;hero.mz+=(dz/(q||1)*v-hero.mz)*k
}
function flies23tick(dt){
 const m=mouth23(),grab=(hero.air?.92:hero.sneak?.62:.5)*me25().grab;
 for(const b of flies23){
  flyStep23(b,dt);
  if(!(b.gone>0)&&!held23s&&Math.hypot(b.x-m[0],(b.y-m[1])*.85,b.z-m[2])<grab)catch23(b)
 }
 for(const [i,b] of bag23.entries()){
  const a=clock*1.5+b.a+i*TAU/Math.max(1,bag23.length),r=.85+.12*Math.sin(clock*3+i),k=1-Math.exp(-dt*7);
  b.x+=(hero.x+r*Math.cos(a)-b.x)*k;b.z+=(hero.z+r*Math.sin(a)-b.z)*k;b.y+=(hero.y+1.35+.22*Math.sin(clock*4.1+i*2)-b.y)*k;b.h=a+pi
 }
 const safe=cover23||(hero.top&&!hero.air||hero.perch)&&highUp23(hero);
 if(bag23.length&&safe&&!dogs23.some(d=>!d.far&&d.knows)){
  if((settle23+=dt)>.7){
   const n=bag23.length,whole=book23.filter(Boolean).length;for(const b of bag23){book23[b.kind]++;free23fly.push({...b,t:0,vx:1.4*Math.cos(b.a),vz:1.4*Math.sin(b.a),up:true})}
   bag23=[];settle23=0;chime23(6);const all=book23.filter(Boolean).length;
   tip((n>1?n+' Falter':'Ein Falter')+' im Falterbuch. '+(all>whole&&all===6?'Alle sechs Arten gefunden!':all+' von 6 Arten.'),2.4)
  }
 }else settle23=0;
 for(const b of free23fly){b.t+=dt;b.y+=dt*(b.up?1.5:1.1);b.x+=b.vx*dt+.5*dt*Math.sin(clock*9+b.a);b.z+=b.vz*dt;b.h=Math.atan2(b.vx,-b.vz)}
 free23fly=free23fly.filter(b=>b.t<3.2)
}
let settle23=0;
