// Dogs and butterflies together: one tick, one drawing pass, sounds and the line under the top bar.
function voice23(set){
 audioStart();if(!enabled||!sound||sound.state!=='running')return;
 try{set(sound,sound.currentTime+.01)}catch{}
}
// Audio sample rate and sound settings must never influence gameplay.
let hiss23=null;
function fillNoise26(d){
 let seed=26019;
 for(let i=0;i<d.length;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;d[i]=seed/2147483648-1}
}
function noiseOf23(s){
 if(hiss23?.sampleRate===s.sampleRate)return hiss23;
 hiss23=s.createBuffer(1,s.sampleRate/2,s.sampleRate);const d=hiss23.getChannelData(0);fillNoise26(d);return hiss23
}
function woof23(at,high,gain,pan){
 if(gain<.012)return;
 voice23((s,t)=>{
  t+=at;const out=s.createGain(),low=s.createBiquadFilter(),o=s.createOscillator(),n=s.createBufferSource(),ng=s.createGain(),side=s.createStereoPanner?.();
  low.type='lowpass';low.frequency.setValueAtTime(1500*high,t);low.frequency.exponentialRampToValueAtTime(420*high,t+.17);low.Q.value=2.4;
  o.type='sawtooth';o.frequency.setValueAtTime(210*high,t);o.frequency.exponentialRampToValueAtTime(345*high,t+.035);o.frequency.exponentialRampToValueAtTime(128*high,t+.17);
  n.buffer=noiseOf23(s);ng.gain.value=.45;
  out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(gain,t+.014);out.gain.exponentialRampToValueAtTime(.0001,t+.2);
  o.connect(low);n.connect(ng).connect(low);low.connect(out);if(side){side.pan.value=pan;out.connect(side).connect(s.destination)}else out.connect(s.destination);
  o.start(t);n.start(t);o.stop(t+.22);n.stop(t+.22)
 })
}
function rustle23(){
 voice23((s,t)=>{const n=s.createBufferSource(),f=s.createBiquadFilter(),g=s.createGain();n.buffer=noiseOf23(s);f.type='bandpass';f.frequency.setValueAtTime(2600,t);f.frequency.linearRampToValueAtTime(4200,t+.3);f.Q.value=.8;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.07,t+.05);g.gain.linearRampToValueAtTime(.02,t+.16);g.gain.linearRampToValueAtTime(.05,t+.22);g.gain.exponentialRampToValueAtTime(.0001,t+.42);n.connect(f).connect(g).connect(s.destination);n.start(t);n.stop(t+.45)})
}
function chime23(n){
 voice23((s,t)=>{for(let i=0;i<3;i++){const o=s.createOscillator(),g=s.createGain(),at=t+i*.075;o.type='sine';o.frequency.value=[660,784,880,988,1175,1319][Math.min(5,n-1)]*[1,1.25,1.5][i];g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.07,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+.5);o.connect(g).connect(s.destination);o.start(at);o.stop(at+.52)}})
}
// Air rushing past at a hook or a great leap.
function whoosh25(gain){
 voice23((s,t)=>{const n=s.createBufferSource(),f=s.createBiquadFilter(),g=s.createGain();n.buffer=noiseOf23(s);f.type='bandpass';f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(1900,t+.12);f.frequency.exponentialRampToValueAtTime(600,t+.34);f.Q.value=1.1;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.15*gain,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+.38);n.connect(f).connect(g).connect(s.destination);n.start(t);n.stop(t+.4)})
}
// Soft paw beats at a gallop, one for the hind pair and one for the fore pair. Nigin sounds lower, velvet paws hardly at all.
function beat25(k){
 if(!enabled||!sound||sound.state!=='running')return;
 try{const s=sound,t=s.currentTime+.005,o=s.createOscillator(),g=s.createGain(),low=isCat?190:150;o.type='sine';o.frequency.setValueAtTime(low*1.5,t);o.frequency.exponentialRampToValueAtTime(low*.6,t+.07);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05*k,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.085);o.connect(g).connect(s.destination);o.start(t);o.stop(t+.09)}catch{}
}
let paws25=0,beatAt25=0;
function beatTick25(){
 let now=0;hero.paws?.forEach((p,i)=>{if(p.stance)now|=1<<i});
 if(hero.speed>8.5&&!hero.air&&!hero.trunk&&!climb&&now&~paws25&&clock>beatAt25){beatAt25=clock+.055;beat25(has25('samt')?.25:1)}paws25=now
}
/*STAUB24*/
function beastTick23(dt){
 held23s=Math.max(0,held23s-dt);chase23(dt);beatTick25();dustTick24(dt);windTick25(dt);talentTick25(dt);dogs23tick(dt);flies23tick(dt);rewards27();panel23()
}
const beast23near=(x,z,cam,far)=>{
 const dx=x-hero.x,dz=z-hero.z;return dx*dx+dz*dz<far*far&&(dx*Math.sin(yaw)-dz*Math.cos(yaw)>-zoom*1.5-3)
};
function wingTri23(a,b,c,col,n){corner23(a,n,col);corner23(b,n,col);corner23(c,n,col)}
// Four wings with a dark or bright edge and an eye spot. The span is larger than life so that you can see it.
function flyMesh23(b,size=1){
 const k=kinds23[b.kind],s=.31*size,cs=Math.cos(b.h||0),sn=Math.sin(b.h||0),lift=b.still>.5?1.15+.3*Math.sin(b.wing||0):.95*Math.sin(b.wing??clock*26+(b.a||0)),tail=k.name==='Schwalbenschwanz';
 const P=(r,u,f)=>[b.x+s*(cs*r+sn*f),b.y+s*u,b.z+s*(sn*r-cs*f)],n=[0,1,0];
 for(const e of [-1,1]){
  const c=Math.cos(lift)*e,u=Math.sin(lift),W=(r,f)=>P(r*c,Math.abs(r)*u,f);
  const root=W(.06,.1),back=W(.06,-.22),tip=W(1.05,.78),out=W(1.12,.2),mid=W(.62,.06),low=W(.8,-.62),in2=W(.2,-.72);
  wingTri23(root,W(.72,.66),mid,k.a,n);wingTri23(W(.72,.66),tip,out,k.edge,n);wingTri23(W(.72,.66),out,mid,k.a,n);
  wingTri23(root,mid,back,k.a,n);wingTri23(back,mid,low,k.b,n);wingTri23(back,low,in2,k.b,n);wingTri23(low,W(.72,-.75),in2,k.edge,n);
  wingTri23(W(.6,.4),W(.78,.34),W(.68,.2),k.dot,n);wingTri23(W(.46,-.4),W(.62,-.44),W(.5,-.58),k.dot,n);
  if(tail)wingTri23(W(.42,-.7),W(.56,-.7),W(.5,-1.1),k.edge,n)
 }
 wingTri23(P(-.05,.03,.35),P(.05,.03,.35),P(0,.04,-.42),ink23,n)
}
// A sign over the head: how much a dog has noticed. Flat towards the camera.
function sign23(d){
 const chase=d.state==='jagt',ask=d.state==='horcht'||d.state==='sucht';if(!chase&&!ask&&!(d.doubt>.1&&d.state!=='froh'))return;
 const k=breeds23[d.breed].size,x=d.x+Math.sin(d.h)*.55*k,z=d.z-Math.cos(d.h)*.55*k,y=d.y+1.32*k+.05*Math.sin(clock*8)*(chase?1:.3),s=(chase?.27:.23)*Math.max(1,Math.hypot(d.x-hero.x,d.z-hero.z)/13),cs=Math.cos(yaw),sn=Math.sin(yaw),n=[-sn*.4,.8,cs*.4];
 const col=chase?rgb23('#ff4a36'):blend23(rgb23('#fff3c4'),rgb23('#ffb02e'),d.doubt),P=(u,v,f=0)=>[x+s*(cs*u)-sn*f*.02,y+s*v,z+s*(sn*u)+cs*f*.02];
 const quad=(a,b,c,e,col,f=0)=>{const q=[a,b,c,e].map(v=>P(v[0],v[1],f));wingTri23(q[0],q[1],q[2],col,n);wingTri23(q[0],q[2],q[3],col,n)};
 const mark=(g,col,f)=>{
  quad([-.13-g,-.08-g],[.13+g,-.08-g],[.13+g,.2+g],[-.13-g,.2+g],col,f);
  if(chase)quad([-.1-g,.34-g],[.1+g,.34-g],[.19+g,1.3+g],[-.19-g,1.3+g],col,f);
  else{quad([-.11-g,.34-g],[.11+g,.34-g],[.11+g,.66+g],[-.11-g,.66+g],col,f);quad([-.02-g,.58-g],[.12,.52-g],[.44+g,.84],[.26,.98+g],col,f);quad([.22-g,.84],[.44+g,.84],[.36+g,1.24+g],[.18,1.06],col,f);quad([.18,1.02-g],[.36,1.26+g],[-.12,1.34+g],[-.1,1.1-g],col,f);quad([-.1,1.08],[-.1,1.34+g],[-.44-g,1.12],[-.24+g,.96-g],col,f)}
 };
 mark(.075,ink23,0);mark(0,col,1.6)
}
function beasts23(o){
 out23=scratch;at23=o;
 for(const d of dogs23)if(!d.far&&beast23near(d.x,d.z,0,95)){dogMesh23(scratch,at23,d);sign23(d)}
 for(const b of flies23)if(!(b.gone>0)&&beast23near(b.x,b.z,0,58))flyMesh23(b);
 for(const b of bag23)flyMesh23(b,.8);for(const b of free23fly)flyMesh23(b,.9);
 dustMesh24();windMesh25();
 for(const h of hearts23)if(h.t>0){
  const s=.13*Math.min(1,h.t*5)*(h.t>1.2?1-(h.t-1.2)*2:1),x=h.x+.16*Math.sin(h.w+h.t*4),y=h.y+h.t*.85,z=h.z,cs=Math.cos(yaw)*s,sn=Math.sin(yaw)*s,n=[0,1,0],P=(u,v)=>[x+cs*u,y+s*v,z+sn*u],c=rgb23('#f4506c');
  wingTri23(P(0,-1),P(1,.25),P(-1,.25),c,n);wingTri23(P(-1,.25),P(0,.25),P(-.5,.85),c,n);wingTri23(P(0,.25),P(1,.25),P(.5,.85),c,n)
 }
 return at23
}
// Text and arrow under the bar. Changes are rare, so the DOM is touched rarely.
let panelState23='';
const count23=()=>book23.reduce((a,b)=>a+b,0);
// One arrow on the screen, so its cache belongs to the display, not the dog.
let arrow26=null,bar26=-1,cue26='';
function panel23(){
 const d=alarm23(),name=d&&breeds23[d.breed].name,word=!d?cover23?'Versteckt':'':d.state==='jagt'?name+(d.since<d.warn26?' • Los!':' jagt dich!'):d.state==='bellt'?name+(highUp23(hero)?' kommt nicht hoch':bush23in()?' wartet draussen':' bellt'):d.state==='sucht'?name+' sucht dich':d.state==='horcht'?name+' horcht':d.state==='froh'||d.state==='freund'?name+' mag dich':d.doubt>.08?name+' in der Nähe':name+' · '+Math.round(Math.hypot(d.x-hero.x,d.z-hero.z)/5)*5+' m';
 const mood=!d?'gut':d.state==='jagt'?(d.since<d.warn26?'start':'rot'):d.state==='sucht'||d.state==='horcht'?'gelb':'gut',hidden=!!cover23&&!!d&&!d.knows&&d.state!=='jagt';
 const total=count23(),near=flies23.some(b=>!(b.gone>0)&&Math.hypot(b.x-hero.x,b.z-hero.z)<20),flies=bag23.length?bag23.length+' dabei'+(total?' · '+total+' im Buch':''):total?total+' im Buch':near?'Falter in der Nähe':'';
 const hunt=d?.state==='jagt',left=hunt&&d.since<d.warn26?Math.ceil(40*(1-d.since/d.warn26)):0;
 if(left!==bar26){bar26=left;$('wach23').style.setProperty('--zeit26',left*2.5+'%')}
 const now=hunt&&!safe23()&&!held23s&&(!hero.air||hero.coy)&&ready25()&&
  Math.hypot(d.x-hero.x,d.z-hero.z)<(cue26?6:5)&&move25();
 const skill=now?(isCat?'Satz':'Haken'):'';
 if(skill!==cue26){cue26=skill;$('ability').classList.toggle('jetzt26',!!skill)}
 const text=skill?name+' · '+skill+'!':word+(hidden?' · versteckt':''),state=text+'|'+mood+'|'+flies;
 if(state!==panelState23){
  panelState23=state;$('wach23').hidden=!text;$('wach23').dataset.mood=mood;label('wachText23',text);$('wachPfeil23').style.display=d?'':'none';
  $('beute23').hidden=!flies;label('beuteText23',flies);$('beute23').setAttribute('aria-label',bag23.length+' Falter fliegen mit, '+total+' im Falterbuch')
 }
 showHearts25(d);
 if(d){const a=Math.round(wrap(Math.atan2(d.x-hero.x,hero.z-d.z)-yaw)*180/pi/4)*4;if(arrow26!==a){arrow26=a;$('wachPfeil23').style.transform='rotate('+a+'deg)'}}
}
let heartState25='';
function showHearts25(d){
 const i=+isCat,n=hearts25[i],all=me25().hearts,on=n<all||!!d&&(d.state==='jagt'||d.state==='sucht'),state=on?n+'/'+all:'';
 if(state===heartState25)return;heartState25=state;const box=$('herz25');box.hidden=!on;if(!on)return;
 box.setAttribute('aria-label',n+' von '+all+' Herzen');
 box.replaceChildren(...Array.from({length:all},(_,k)=>{const e=document.createElement('i');e.className=k<n?'voll':'';return e}))
}
function showBook23(){
 const box=$('buch23');box.replaceChildren(...kinds23.map((k,i)=>{const li=document.createElement('li'),b=document.createElement('b'),t=document.createElement('span');b.textContent=book23[i]?k.name:'Noch unbekannt';t.textContent=book23[i]?book23[i]+'×':'–';li.className=book23[i]?'yes':'';li.style.setProperty('--falter','rgb('+k.a.map(v=>Math.round(v*255)).join(' ')+')');li.append(b,t);return li}));
 label('buchZahl23',book23.filter(Boolean).length+' von 6 Arten · '+count23()+' Falter')
}
$('hunde23').onchange=e=>{dogMode23=e.target.value;resetDogs26();mercy25=0;panel23();showTalents25()};
$('vorlauf26').onchange=e=>{extra26=Number(e.target.value)||0;showTalents25()};
const buzzLabel23=()=>{const b=$('summ23');b.setAttribute('aria-pressed',String(buzzOn23));b.textContent=buzzOn23?'Vibration an':'Vibration aus'};buzzLabel23();
$('summ23').hidden=!navigator.vibrate;$('summ23').onclick=()=>{buzzOn23=!buzzOn23;buzzLabel23();buzz23(20)};
