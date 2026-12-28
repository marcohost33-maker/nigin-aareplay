// The three optional waypoints are approach points on the path, never on the wood.
const takeoffs=apLogs.map((t,i)=>({x:t.x,z:t.z+1.47,area:'Stamm '+(i+1),bonus:i}));
let waypoint=null,assisted=false;
function target(){return waypoint||pin13||(quest13?jobs[stage]:null)}
function ready(){return waypoint&&!hero.air&&!climb&&!hero.perch&&dist(hero,waypoint)<.19}
function clearDetour(){
 waypoint=null;assisted=false;stopGuide();trail=[];nextCheck=0
}
function align(){
 yaw=0;pitch=.215;hero.sneak=false;
 tip('Jetzt «Sprung» drücken · ohne Stick oder Lauftaste.',3)
}
function planDetour(i){
 if(i>=0&&(hero.air||hero.perch||climb||logsCleared.has(i)))return;
 clearDetour();close();
 if(i<0){guide();sense=clock+8;refresh();return}
 waypoint=takeoffs[i];hero.rest=false;hero.sneak=false;
 if(ready())align();else toggleGuide();
 refresh()
}
function detourPanel(){
 const off=hero.air||hero.perch||climb;
 const done=logsCleared.size===3;
 label('detourHelp',done?'Alle drei Sprünge geschafft.':off?'Erst landen oder absteigen, dann einen Stamm wählen.':'Wähle einen Stamm. Am Absprung reicht ein Druck auf «Sprung».');
 for(let i=0;i<3;i++){
  const b=$('log'+i),ok=logsCleared.has(i);
  b.disabled=!!off||ok;
  b.classList.toggle('cleared',ok);
  b.classList.toggle('selected',waypoint===takeoffs[i]);
  b.lastElementChild.textContent=ok?'✓ Geschafft':waypoint===takeoffs[i]?'Fortsetzen':Math.ceil(dist(hero,takeoffs[i]))+' m';
  b.setAttribute('aria-label','Stamm '+(i+1)+' · '+b.lastElementChild.textContent)
 }
 $('mainTrail').hidden=!waypoint;
 const z=clamp(hero.z,72,151),x=38+(151-z)*404/79;
 $('mapPin').setAttribute('transform','translate('+x+' '+(52+11*Math.sin(x/51))+')');
 for(let i=0;i<3;i++)$('mapMark'+i).setAttribute('fill',logsCleared.has(i)?'#9be5c3':waypoint===takeoffs[i]?'#ffce6c':'#fff4cd')
}
for(let i=0;i<3;i++)$('log'+i).onclick=()=>planDetour(i);
$('mainTrail').onclick=()=>planDetour(-1);

const linePoints=[];
for(let i=0;i<=480;i+=4)linePoints.push(i+','+(52+11*Math.sin(i/51)));
$('trackLine').setAttribute('d','M'+linePoints.join(' L'));
apLogs.forEach((t,i)=>{
 const x=38+(151-t.z)*404/79,y=52+11*Math.sin(x/51);
 for(const kind of ['circle','text']){
  const el=document.createElementNS('http://www.w3.org/2000/svg',kind);
  el.setAttribute('transform','translate('+x+' '+y+')');
  if(kind==='circle'){el.id='mapMark'+i;el.setAttribute('r',13);el.setAttribute('stroke','#143435');el.setAttribute('stroke-width',3)}
  else{el.textContent=i+1;el.setAttribute('y',6);el.setAttribute('fill','#143435')}
  $('mapMarks').append(el)
 }
});
