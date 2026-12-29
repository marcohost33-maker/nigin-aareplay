// Ten talents per animal. Both start with the same total, spread the opposite way: Nigin is the strong runner, Digi Cat
// the light acrobat. Points come from what you do, both animals get the same number and spend them on their own.
// The menu shows the very numbers the movement works with: one function gives both.
const names25=['Stärke','Gewicht','Grösse','Antritt','Geschwindigkeit','Agilität','Reaktion','Sprungkraft','Gesundheit','Balance'];
const base25=[[6,6,6,4,7,4,4,4,6,3],[3,3,4,7,4,7,5,7,3,7]],TOP25=10,GIFT25=5;
let add25=[names25.map(()=>0),names25.map(()=>0)],flights25=0,hearts25=[4,3],heal25=[0,0],mercy25=0;
const FLEE25=[1,3,6,10,15],FLY25=[10,25,50];
const level25=(i,k)=>base25[i][k]+add25[i][k];
// What a set of levels means in metres, seconds and hearts. i = 0 fox, 1 cat.
function body25(i,l){
 const [power,weight,size,start,speed,agile,react,spring,health,balance]=l;
 return {
  pull:.5+.07*power+(i?.24:0),climb:(2.4+.2*power)/3,slow:11.5-.33*power,hold:1.45-.085*power,
  grip:.045*weight,loud:.85+.027*weight,
  scale:1+.03*(size-base25[i][2]),grab:.8+.05*size,seen:.88+.03*size,
  start:6+2*start,top:10.6+.35*speed,
  steer:32+4*agile,air:7+1.5*agile,wait:9-.5*agile,
  warn:.45+.1*react,early:.1+.0125*react,coyote:.06+.01*react,spot:3+.17*react,
  jump:5.8+.2*spring,
  hearts:1+Math.ceil(health/2),heal:50-3*health,
  keep:.08*balance,land:.9-.09*balance
 }
}
let able25=[0,1].map(i=>body25(i,base25[i]));
const me25=()=>able25[+isCat];
// Special abilities: the first is there from the start, the others open at a level of one talent.
const perks25=[[
 {id:'haken',name:'Haken',text:()=>'Im Sprint '+press24('e','Haken')+' drücken: Nigin schlägt sofort einen Haken und behält das Tempo. Hunde schiessen vorbei.'},
 {id:'blitz',name:'Blitzstart',k:3,at:7,text:()=>'Jagt ein Hund los, rennt Nigin 2,5 Sekunden lang 12 % schneller.'},
 {id:'nase',name:'Feine Nase',k:6,at:8,text:()=>'Zeigt Hunde bis 70 Meter an, auch wenn sie dich noch nicht bemerkt haben.'},
 {id:'rempler',name:'Rempler',k:1,at:9,text:()=>'Im Sprint stösst Nigin einen Hund zur Seite, statt sich fangen zu lassen. Alle 15 Sekunden.'}
],[
 {id:'satz',name:'Riesensatz',text:()=>'Im Sprint '+press24('e','Satz')+' drücken: Digi Cat springt rund 14 Meter weit. Hunde bleiben kurz stehen und staunen.'},
 {id:'samt',name:'Samtpfoten',k:9,at:10,text:()=>'Laufen macht kein Geräusch, der Sprint nur halb so viel. Schmetterlinge fliehen später.'},
 {id:'doppel',name:'Doppelsprung',k:7,at:10,text:()=>'In der Luft nochmals springen.'},
 {id:'neun',name:'Neun Leben',k:8,at:7,text:()=>'Rettet dein letztes Herz einmal in 90 Sekunden.'}
]];
const has25=id=>{const i=+isCat,p=perks25[i].find(p=>p.id===id);return !!p&&(p.k===undefined||level25(i,p.k)>=p.at)};
// Points: a gift to begin with, then marks, log leaps, every new kind of butterfly, many butterflies and dogs left behind.
const points25=(marks,logs,book,flights)=>GIFT25+marks+logs+book.filter(Boolean).length+FLY25.filter(n=>book.reduce((a,b)=>a+b,0)>=n).length+FLEE25.filter(n=>flights>=n).length;
const earned25=()=>points25(stage,logsCleared.size,book23,flights25);
const free25=i=>earned25()-add25[i].reduce((a,b)=>a+b,0);
let known25=GIFT25,news25=false,told25=false;
function apply25(){
 able25=[0,1].map(i=>body25(i,base25[i].map((v,k)=>v+add25[i][k])));
 for(const i of [0,1])hearts25[i]=clamp(hearts25[i],1,able25[i].hearts);
 // A new size: the paws are set down anew.
 const size=[FOX19.sc,GAIT18.sc].join();FOX19.sc=able25[0].scale;GAIT18.sc=sc=1.63*able25[1].scale;
 if(size!==[FOX19.sc,GAIT18.sc].join())hero.paws=null;
 badge25()
}
// One terminal event per dog. Only the shared escape count belongs in the save.
const empty27=()=>({heim:0,distanz:0,fang:0,last:null});
const runs27=[empty27(),empty27()];
function result27(d,art){
 const i=+isCat,r=runs27[i];
 r[art]++;r.last=d.ende27=Object.freeze({art,tier:i,hund:d.breed,zeit:clock});
 d.hot=false
}
function showRuns27(i){
 const r=runs27[i],e=r.last;
 label('bilanz27',animal25[i]+' · '+(r.heim+r.distanz)+' abgehängt · '+r.fang+' Mal erwischt');
 label('ende27',e?breeds23[e.hund].name+({heim:' hat aufgegeben.',distanz:' hat den Anschluss verloren.',fang:' hat dich erwischt.'})[e.art]:'Noch keine Jagd beendet.')
}
function set25(talents,flights){
 runs27[0]=empty27();runs27[1]=empty27();
 for(const d of dogs23)d.ende27=null;
 add25=talents?talents.map(l=>[...l]):[names25.map(()=>0),names25.map(()=>0)];flights25=flights||0;able25=[0,1].map(i=>body25(i,names25.map((_,k)=>level25(i,k))));
 able25.forEach((a,i)=>{hearts25[i]=a.hearts});heal25.fill(0);mercy25=shove25=nine25=0;rest25.fill(0);known25=earned25();news25=false;apply25()
}
function badge25(){
 const n=Math.max(free25(0),free25(1)),b=$('punkte25');label('punkte25',String(n));b.hidden=n<1;
 const t='Pause und Menü'+(n>0?' · '+n+(n===1?' Talentpunkt':' Talentpunkte')+' frei':'');if($('apMenu').getAttribute('aria-label')!==t)$('apMenu').setAttribute('aria-label',t)
}
// Special moves. rest25: when each of them is ready again, by the game clock.
const rest25=[0,0,0,0];let hook25=null,boost25=0,quick25=0,surge25=0,twice25=false;
const ready25=()=>rest25[+isCat]<=clock;
const quickLabel25=()=>{const w=rest25[+isCat]-clock;return (isCat?'Satz':'Haken')+(w>0?' '+Math.ceil(w):'')};
// Is the ability button the special move right now? A moment longer than the sprint, so that the label does not flicker.
const fast25=()=>quick25>clock&&!hero.trunk&&!climb&&!hero.perch;
// A tree right ahead or a mark to read comes first.
function move25(){
 if(!fast25()||hero.top?.kind==='ast')return false;
 if(!isCat){const j=jobs[stage];return !(quest13&&j&&!j.cat&&dist(hero,j)<=2.25)}
 const t=hero.top?null:tree23(hero.x,hero.z,1.7,hero.h);return !(t&&Math.abs(wrap(Math.atan2(t.x-hero.x,hero.z-t.z)-hero.h))<.6)
}
function special25(){
 if(hero.air&&!hero.coy)return false;
 if(!ready25()){tip((isCat?'Der Satz':'Der Haken')+' ist gleich wieder bereit.',1);return true}
 const v=Math.max(hero.speed,.96*me25().top);rest25[+isCat]=clock+me25().wait;buzz23(18);
 if(isCat){
  const a=Math.atan2(hero.mx,-hero.mz);beginLeap();surge25=.9;hero.air=true;hero.top=null;hero.rest=false;hero.coy=jump=0;hero.cutAt=0;
  hero.vy=me25().jump+.8;hero.mx=Math.sin(a)*(v+3.4);hero.mz=-Math.cos(a)*(v+3.4);prey23=reach23();puff24(hero.x,hero.y,hero.z,9,.16,2.1);whoosh25(1);
  // Dogs close behind stop for a moment and stare after it.
  for(const d of dogs23)if(!d.far&&d.state==='jagt'&&dist(d,hero)<12)d.awe=.7;
  return true
 }
 // Where to? The way the stick already points, otherwise away from the dog, into the open.
 const now=Math.atan2(hero.mx,-hero.mz),d=alarm23(),free=a=>{let m=0;while(m<9&&!blocked13(hero.x+m*Math.sin(a),hero.z-m*Math.cos(a),.1))m+=.6;return m};
 let turn=want25===null?0:wrap(want25-now),swing=Math.abs(turn)<.5;
 if(swing){const side=d&&d.state==='jagt'?Math.sign(wrap(Math.atan2(d.x-hero.x,hero.z-d.z)-now))||1:1,l=free(now-1.25*side),m=free(now+1.25*side);turn=1.25*(l>=Math.min(5,m)?-side:side)}
 hook25={turn:clamp(turn,-2.2,2.2),v,left:.13,swing:swing?clamp(turn,-2.2,2.2):0};puff24(hero.x,hero.y,hero.z,11,.17,2.4);whoosh25(.8);return true
}
let want25=null;
// The sharp turn itself: the way swings round within eight ticks at full speed, the view follows more calmly.
function hookStep25(dt){
 const h=hook25;if(!h)return false;
 if(h.left>0){const k=Math.min(1,dt/h.left),a=Math.atan2(hero.mx,-hero.mz)+h.turn*k;h.turn*=1-k;h.left-=dt;hero.mx=Math.sin(a)*h.v;hero.mz=-Math.cos(a)*h.v}
 if(h.swing){const s=clamp(h.swing,-5.5*dt,5.5*dt);yaw=wrap(yaw+s);h.swing-=s}
 if(h.left<=0&&!h.swing)hook25=null;
 return h.left>0||!!h.swing
}
function talentTick25(dt){
 if(hero.speed>.55*me25().top&&!hero.air)quick25=clock+.5;
 surge25=hero.air?Math.max(0,surge25-dt):0;if(!hero.air)twice25=false;
 const i=+isCat,m=me25();
 if(hearts25[i]<m.hearts){
  const hunted=dogs23.some(d=>!d.far&&d.state==='jagt');heal25[i]+=hunted?0:dt*(hero.rest||cover23?3:1);
  if(heal25[i]>=m.heal){heal25[i]=0;hearts25[i]++}
 }else heal25[i]=0;
}
function rewards27(){
 const i=+isCat;
 const all=earned25();if(all>known25){known25=all;news25=true;badge25()}
 if(news25&&clock>msg+.3){news25=false;tip('Neuer Talentpunkt für beide Tiere! Verteile ihn im Menü unter «Talente».',3.2);chime23(3)}
 else if(!told25&&clock>14&&clock>msg+1&&!following&&!alarm23()){told25=true;if(free25(i)>0)tip('Du hast '+free25(i)+' Talentpunkte. Verteile sie im Menü unter «Talente».',3.4)}
}
// A dog gave up: that counts.
function shaken25(d){
 result27(d,d.far?'distanz':'heim');flights25++;mercy25=Math.max(0,mercy25-1);tip(breeds23[d.breed].name+' abgehängt! '+(flights25===1?'Dein erster Hund.':'Schon '+flights25+' Hunde.'),2)
}

// The menu page. It is built once and then only updated, so that the focus stays on the button just pressed.
const num25=(v,n=1)=>v.toFixed(n).replace('.',','),cent25=v=>Math.round(100*v)+' %',animal25=['Nigin','Digi Cat'];
const works25=[
 (m,i)=>'zieht sich '+num25(m.pull,2)+' m hoch, klettert '+num25(4.6*m.climb)+' m/s',
 (m,i)=>'entgleitet '+num25(m.grip,2)+' s lang jedem Hund, Schritte '+cent25(m.loud)+' laut',
 (m,i)=>'hascht '+cent25(m.grab)+' weit, für Hunde auf '+cent25(m.seen)+' der Weite zu sehen',
 (m,i)=>'in '+num25((m.top-JOG23)/m.start,2)+' s im vollen Sprint',
 (m,i)=>'sprintet '+num25(3.6*m.top)+' km/h',
 (m,i)=>'engste Kurve im Sprint '+num25(m.top*m.top/m.steer)+' m Radius, '+(i?'Satz':'Haken')+' alle '+num25(m.wait)+' s',
 (m,i)=>(Object.hasOwn(modes25,dogMode23)?num25(headStart29(m),2)+' s Vorsprung bei Jagd, ':'Keine Jagd, ')+'hascht ab '+num25(m.spot)+' m',
 (m,i)=>'springt aus dem Stand '+num25(m.jump*(m.jump/UP23-1/60)/2,2)+' m hoch',
 (m,i)=>m.hearts+' Herzen, eines heilt in '+num25(m.heal,0)+' s',
 (m,i)=>'behält in Kurven '+cent25(m.keep)+' des Tempos, harte Landung bremst bis '+cent25(m.land)
];
const plan25=[[[3,7],[1,9],[6,8],[4,10],[0,10],[8,10],[5,10],[7,10],[9,10],[2,10]],[[9,10],[7,10],[8,7],[3,10],[5,10],[4,10],[6,10],[0,10],[8,10],[2,10],[1,10]]];
let shown25=0;const rows25=[];
function el25(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function plus25(i,k,d){
 if(d>0?free25(i)<1||level25(i,k)>=TOP25:add25[i][k]<1)return false;
 add25[i][k]+=d;apply25();return true
}
for(let k=0;k<10;k++){
 const li=el25('li'),name=el25('b','',names25[k]),step=el25('span','stufe25'),bar=el25('span','balken25'),text=el25('p'),less=el25('button','','−'),more=el25('button','','+');
 bar.setAttribute('aria-hidden','true');for(let n=0;n<TOP25;n++)bar.append(el25('i'));
 for(const [b,d] of [[less,-1],[more,1]])b.onclick=()=>{
  const ok=plus25(shown25,k,d);showTalents25(shown25);
  label('talentInfo25',ok?names25[k]+' jetzt auf Stufe '+level25(shown25,k)+'. '+left25(shown25):d<0?'Hier ist kein Punkt verteilt.':level25(shown25,k)>=TOP25?'Höchste Stufe erreicht.':'Kein Punkt mehr frei.')
 };
 name.append(step);li.append(name,less,more,bar,text);$('werte25').append(li);rows25.push({li,step,bar,text,less,more})
}
const left25=i=>{const n=free25(i);return n===1?'Noch 1 Punkt frei.':n?'Noch '+n+' Punkte frei.':'Alle Punkte verteilt.'};
function showTalents25(i=+isCat){
 preview29();
 showRuns27(i);
 shown25=i;const o=1-i,m=body25(i,names25.map((_,k)=>level25(i,k)));
 [0,1].forEach(n=>{$('tier25'+n).setAttribute('aria-pressed',n===i)});
 label('talentFrei25',left25(i));label('talentArt25',i?'Leicht, wendig, sprungstark. Setzt über alles hinweg.':'Schnell, stark, kräftig gebaut. Rennt schneller als Digi Cat.');
 rows25.forEach((r,k)=>{
  const now=level25(i,k),base=base25[i][k],free=free25(i)>0&&now<TOP25,text=works25[k](m,i);
  let next='';if(free){const l=names25.map((_,j)=>level25(i,j)+(j===k));next=works25[k](body25(i,l),i)}
  r.step.textContent=now+' / '+TOP25;[...r.bar.children].forEach((e,n)=>{e.className=(n<base?'eigen':n<now?'dazu':'')+(n===level25(o,k)-1?' anderes':'')});
  r.text.replaceChildren(text[0].toUpperCase()+text.slice(1)+'.',...next&&next!==text?[el25('span','plus25','Nächster Punkt: '+next+'.')]:[]);
  for(const [b,word,ok] of [[r.less,'weniger',add25[i][k]>0],[r.more,'mehr',free]]){b.setAttribute('aria-label',names25[k]+' '+word);b.setAttribute('aria-disabled',String(!ok))}
 });
 $('gaben25').replaceChildren(...perks25[i].map(p=>{
  const on=p.k===undefined||level25(i,p.k)>=p.at,li=el25('li',on?'offen':'');li.append(el25('b','',p.name),el25('em','',on?'Freigeschaltet':'ab '+names25[p.k]+' '+p.at),el25('p','',p.text()));return li
 }));
 const sum=book23.reduce((a,b)=>a+b,0),up=(list,n)=>list.find(v=>v>n);
 $('quellen25').replaceChildren(...[
  ['Startgeschenk',GIFT25+' Punkte'],['Uferzeichen',stage+' von 6'],['Stammsprünge',logsCleared.size+' von 3'],['Falterarten im Buch',book23.filter(Boolean).length+' von 6'],
  ['Viele Falter',sum+(up(FLY25,sum)?' · nächster Punkt bei '+up(FLY25,sum):' · alles geholt')],['Hunde abgehängt',flights25+(up(FLEE25,flights25)?' · nächster Punkt bei '+up(FLEE25,flights25):' · alles geholt')]
 ].map(([a,b])=>{const li=el25('li');li.append(el25('span','',a),el25('b','',b));return li}))
}
[0,1].forEach(n=>{$('tier25'+n).onclick=()=>{showTalents25(n);label('talentInfo25','')}});
$('vorschlag25').onclick=()=>{
 const i=shown25,before=free25(i);for(const [k,to] of plan25[i])while(level25(i,k)<to&&plus25(i,k,1));
 showTalents25(i);label('talentInfo25',before?'Verteilt nach den Stärken von '+animal25[i]+'. Du kannst alles wieder ändern.':'Kein Punkt mehr frei.')
};
$('leer25').onclick=()=>{add25[shown25].fill(0);apply25();showTalents25(shown25);label('talentInfo25','Alle Punkte von '+animal25[shown25]+' sind wieder frei.')};
