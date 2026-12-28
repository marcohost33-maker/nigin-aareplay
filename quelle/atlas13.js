const places13=[
 ['Kieselweg',apRoad(144),144],['Wehrsteg',-35,54],['Vogelinsel',islandCenter(-64),-64],['Südsteg',66,176],
 ['Ostufer',flow(90)+half(90)+17,90],['Sportpark',254,-262],['Gärten',-224,246],['Höhenwald',-322,-128]
].map(([area,x,z],i)=>{
 for(let r=0;r<=14;r++)for(let j=0;j<16;j++){
  let q={area,x:x+r*Math.cos(j*pi/8),z:z+r*Math.sin(j*pi/8),id:i+1};
  if(valid(q.x,q.z,.6)&&!logAt(q.x,q.z))return q
 }
 throw Error('Ziel '+area)
});
let selected13=null,routePreview13=[],mapBase13=null;
function drawBase13(){
 const f=document.createElement('canvas');f.width=1000;f.height=950;
 const g=f.getContext('2d'),d=g.createLinearGradient(0,0,960,750);
 d.addColorStop(0,'#81ac86');d.addColorStop(.39,'#c4cf92');d.addColorStop(.62,'#e1d49b');d.addColorStop(1,'#97bc84');
 g.fillStyle=d;g.fillRect(0,0,1000,950);
 transform14(g);
 const line=(pts,color,w,fill=false)=>{
  g.beginPath();for(const [x,z] of pts)g.lineTo(x,z);
  if(fill){g.closePath();g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.lineWidth=w;g.stroke()}
 };
 for(let j=0;j<18;j++)for(const side of [-1,1]){
  const pts=[];for(let z=-380;z<=380;z+=4)pts.push([side*(242+10*j+15*Math.sin(z*.021+j*.09)+7*Math.sin(z*.041)),z]);
  line(pts,'#40695436',1.3)
 }
 const curve=(a,b,f)=>Array.from({length:b-a+1},(_,i)=>[f(a+i),a+i]);
 const stream=[...curve(-380,380,z=>flow(z)-half(z)),...curve(-380,380,z=>flow(z)+half(z)).reverse()];
 line(stream,'#fcdf9b',6);line(stream,'#287f90',1,true);
 for(let j=-5;j<=5;j++)line(curve(-380,380,z=>flow(z)+half(z)*j/6+2*Math.cos(z/12+j)),j%2?'#8cc9be73':'#43b2bb8c',2);
 line([...curve(-195,195,z=>islandCenter(z)-islandWidth(z)),...curve(-195,195,z=>islandCenter(z)+islandWidth(z)).reverse()],'#b8c57a',1,true);
 line(curve(-170,170,islandCenter),'#fff0b7',3);
 for(let sign of [-1,1]){
  line(curve(-380,380,z=>flow(z)+sign*(half(z)+(sign<0?34:35))),'#8d927e',7);
  line(curve(-310,295,z=>flow(z)+sign*(half(z)+(sign<0?15:17))),'#fff0bd',3)
 }
 g.fillStyle='#85ae68';g.fillRect(-297,196,142,98);g.fillRect(201,-293,110,62);
 g.fillStyle='#618862';for(let i=0;i<8;i++)g.fillRect(-292+i*17,201,8,88);
 g.strokeStyle='#f7f1ce';g.lineWidth=1.2;g.strokeRect(211,-287,90,50);
 for(const t of r94bTrees.concat(apWood,apTrees)){
  g.beginPath();g.arc(t.x,t.z,3.5,0,TAU);g.fillStyle='#426e50b5';g.fill()
 }
 for(const b of solids){g.fillStyle='#aa7153';g.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)}
 g.fillStyle='#826e55';g.fillRect(-110,21,120,22);
 for(const b of spans13){g.fillStyle='#5a4738';g.fillRect(b.a,b.z-5,b.b-b.a,10);g.fillStyle='#ffe6ab';g.fillRect(b.a,b.z-3,b.b-b.a,6)}
 if(lens14.k>1){detail14(g,line);return f}
 g.fillStyle='#194535';g.font='bold 22px Georgia';g.textAlign='center';
 for(const [s,x,z] of [['Westufer',-205,-232],['Ostufer',242,240],['A A R E',1,-286]]){
  g.fillStyle=x===1?'#eefcf2':'#2d513b';g.fillText(s,x,z)
 }
 g.fillStyle='#153e33';g.font='700 18px system-ui';g.fillText('N',355,-333);
 line([[345,-300],[355,-328],[365,-300],[355,-306]],'#153e33',1,true);
 line([[-369,336],[-369,343],[-269,343],[-269,336]],'#143d31',3);g.fillText('100 m',-319,329);
 return f
}
function paint13(){
 const m=$('riverMap'),g=m.getContext('2d');
 g.drawImage(mapBase13??=drawBase13(),0,0);g.save();transform14(g);const mag=lens14.k;
 if(routePreview13.length){
  g.beginPath();g.moveTo(hero.x,hero.z);for(const q of routePreview13)g.lineTo(q.x,q.z);
  g.strokeStyle='#162d2a';g.lineWidth=7/mag;g.stroke();g.setLineDash([10/mag,6/mag]);g.strokeStyle='#ffe078';g.lineWidth=4/mag;g.stroke();g.setLineDash([])
 }
 function dot(p,r,bg,fg){
  g.beginPath();g.arc(p.x,p.z,r/mag,0,TAU);g.fillStyle=bg;g.fill();g.lineWidth=3/mag;g.strokeStyle=fg;g.stroke()
 }
 for(const p of places13){
  const sel=p.id===selected13?.id;
  dot(p,16,sel?'#ffdb7b':'#173f36',sel?'#183c33':'#fff3c7');
  g.font='bold '+20/mag+'px system-ui';g.textAlign='center';g.fillStyle=sel?'#173f36':'#ffedbd';g.fillText(p.id,p.x,p.z+7/mag)
 }
 if(selected13&&!selected13.id){dot(selected13,13,'#ffda65','#153c35');dot(selected13,4,'#153c35','#153c35')}
 g.translate(hero.x,hero.z);g.scale(1/mag,1/mag);g.rotate(yaw);
 g.beginPath();g.moveTo(0,-23);g.lineTo(14,13);g.lineTo(0,8);g.lineTo(-14,13);g.closePath();
 g.lineWidth=7;g.strokeStyle='#19332d';g.stroke();g.lineWidth=3;g.strokeStyle='#fff8d7';g.stroke();g.fillStyle='#f77830';g.fill();g.restore();legend14(g)
}
function choose13(p){
 selected13=p;routePreview13=[];
 const busy=!!(hero.air||hero.perch||climb);
 if(p&&!busy)routePreview13=pathTo(hero,p);
 const length=routePreview13.reduce((s,q,i)=>s+dist(q,i?routePreview13[i-1]:hero),0);
 const ok=p&&length>0&&dist(p,hero)>=.86;
 $('mark13').disabled=!ok;$('mission13').disabled=busy||stage>=6;
 label('mapInfo13',busy?'Zum Setzen eines Ziels zuerst landen oder absteigen.':!p?'Zwei Stege verbinden die Ufer über die Insel.':ok?p.area+' · '+Math.round(length)+' m zu Fuss':dist(p,hero)<.86?'Du bist bereits hier.':'Kein Weg gefunden. Wähle einen freien Punkt in der Nähe.');
 for(const b of $('places13').children)b.setAttribute('aria-pressed',String(p?.id===+b.dataset.place));
 paint13()
}
function hideMap13(){
 clearMapInput15();
 dlg.classList.remove('mapOpen');$('atlas13').hidden=true;dlg.setAttribute('aria-labelledby','apHeading')
}
function openMap13(){
 if(lost)return;
 if(!dlg.open)menu();
 forget();forgetPhoto();
 stopTest17();dlg.classList.add('mapOpen');$('atlas13').hidden=false;dlg.setAttribute('aria-labelledby','title13');
 label('here13',(isCat?'Digi Cat':'Nigin')+' · '+region13(hero));
 label('mission13',stage===6?'Alle Zeichen gefunden':'Uferzeichen verfolgen · '+stage+'/6');
 reset14();choose13(pin13);$('mapClose').focus({preventScroll:true});
 document.querySelector('.mapBody').scrollTop=0;document.querySelector('.mapList').scrollTop=0
}
function mode13(p,mission=false){
 clearDetour();pin13=p;quest13=mission;close();
 if(target()){guide();sense=clock+8}
 else sense=0;
 tip(p?'Ziel markiert · mit «Folgen» loslaufen.':mission?'Finde die sechs Uferzeichen.':'Freies Erkunden · Karte mit M öffnen.',2.1);
 refresh()
}
$('places13').replaceChildren(...places13.map(p=>{
 const e=document.createElement('button');e.dataset.place=p.id;e.textContent=p.id+'  '+p.area;e.onclick=()=>{if(lens14.k>1)view14(p.x,p.z,lens14.k);choose13(p);recap14()};return e
}));
/*LENS14*/
$('openMap13').onclick=$('apMission').onclick=openMap13;
$('mapClose').onclick=close;
$('mark13').onclick=()=>{if(selected13&&!$('mark13').disabled)mode13(selected13)};
$('unmark13').onclick=()=>mode13(null);
$('mission13').onclick=()=>mode13(null,true);
