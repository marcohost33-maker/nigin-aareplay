// A bonus counts only after a ground-to-ground leap across the centre line of a log.
const logsCleared=new Set();
let flight=null,activeTab=0,returnFocus=null;
function beginLeap(){
 flight=hero.perch||logAt(hero.x,hero.z)?null:{x:hero.x,z:hero.z,previous:{x:hero.x,z:hero.z,y:hero.y},over:-1}
}
function scoreLeap(){
 if(!flight)return;
 let prev=flight.previous;
 for(let i=0;i<apLogs.length;i++){
  let t=apLogs[i],a=prev.z-t.z,b=hero.z-t.z;
  if(a*b>0||a===b)continue;
  const u=a/(a-b),x=lerp(prev.x,hero.x,u),y=lerp(prev.y,hero.y,u);
  if(Math.abs(x-t.x)<1.65&&y>t.y+.016)flight.over=i
 }
 if(!hero.air){
  let i=flight.over,t=apLogs[i];
  if(t&&!logsCleared.has(i)&&Math.abs(hero.z-t.z)>.53&&Math.abs(flight.z-t.z)>.53&&(hero.z-t.z)*(flight.z-t.z)<0&&!logAt(hero.x,hero.z)){
   logsCleared.add(i);if(waypoint?.bonus===i)clearDetour();tip(logsCleared.size===3?'Alle drei Stämme übersprungen!':'Stammsprung · '+logsCleared.size+' von 3')
  }
  flight=null;assisted=false
 }else flight.previous={x:hero.x,z:hero.z,y:hero.y}
}
const tabs=[...dlg.querySelectorAll('[role=tab]')];
// The number of a page is part of its name, the order of the tabs is another matter.
const page25=tab=>Number(tab.id.slice(3)),besides25=(tab,d)=>page25(tabs[(tabs.indexOf(tab)+d+tabs.length)%tabs.length]);
function selectTab(n,focus=false){
 if(n!==1){stopTest17();stopListen18()}
 activeTab=n;tabs.forEach(tab=>{
  const i=page25(tab);tab.tabIndex=n===i?0:-1;tab.setAttribute('aria-selected',n===i);$('sheet'+i).hidden=n!==i;if(focus&&n===i)tab.focus({preventScroll:true})
 });
 const box=$('sheet'+n);box.scrollTop=0;
 if(n===2){showTimes();rasterInfo()}
 if(n!==3)forget();
 if(n!==3&&resetPending){resetPending=false;label('apRestart','Neu beginnen')}
}
tabs.forEach(el=>{
 el.onclick=()=>selectTab(page25(el));
});
function menuKeys(e){
  if(!tabs.includes(e.target)||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  const n={Home:page25(tabs[0]),End:page25(tabs.at(-1)),ArrowRight:besides25(e.target,1),ArrowLeft:besides25(e.target,-1)}[e.key];
  if(Number.isInteger(n)){e.preventDefault();selectTab(n,true)}
}
function journey(){
 detourPanel();
 const box=dlg.querySelector('.stops');box.replaceChildren();
 for(let i=0;i<3;i++){
  const item=document.createElement('div'),name=document.createElement('b'),status=document.createElement('em'),dots=document.createElement('span');
  let count=clamp(stage-2*i,0,2),current=quest13&&!waypoint&&i===Math.floor(stage/2);
  item.className='stop'+(current?' current':'');
  name.textContent=['Kieselbank','Schilfsaum','Wehr'][i];
  status.textContent=count===2?'Geschafft':current?'Aktuell':count?'Pausiert':'Offen';
  for(let j=0;j<2;j++){let d=document.createElement('i');d.className=j<count?'done':'';dots.append(d)}
  dots.setAttribute('role','img');dots.setAttribute('aria-label',count+' von 2 Zeichen');
  item.append(status,name,dots);box.append(item)
 }
 label('progress',stage+' / 6 Zeichen');label('bonus',logsCleared.size+' / 3');
 if(!quest13&&!waypoint)label('apStory',pin13?'Dein Ziel ist '+pin13.area+'. Mit '+press24('g','Folgen')+' gehst du dorthin.':'Du kannst mit beiden Tieren überall an Land laufen. Über die zwei Stege kommst du ans andere Ufer. Auf der Flusskarte kannst du freiwillig die Uferzeichen starten.');
 else if(waypoint)label('apStory','Zusatzroute zu Stamm '+(waypoint.bonus+1)+'. Mit «Folgen» weitergehen oder unten die Route beenden.');
 else if(stage<6)label('apStory',hero.perch?'Mit '+press24('e','Abstieg')+' absteigen, dann zu Nigin wechseln.':jobs[stage].cat?'Mit Digi Cat zur Leiter gehen und mit '+press24('e','Klettern')+' hochklettern.':'Nigin nimmt am goldenen Zeichen die Fährte auf. '+press24('g','Folgen')+' führt dich dorthin.')
 else label('apStory','Alle Uferzeichen gefunden. '+(logsCleared.size===3?'Auch die drei Stammsprünge sind geschafft.':'Für die Zusatzaufgabe kannst du jetzt frei zurücklaufen.'))
}
function rasterInfo(){
 updateMode();if(cpuOnly&&!softOn){label('apPerf','CPU-Ansicht wird vorbereitet.');return}const aa=gl?.getContextAttributes()?.antialias;
 label('apPerf',softOn?softCanvas.width+' × '+softCanvas.height+' Pixel · CPU · '+Math.round(dropped*1000)+' ms verworfen':gl.drawingBufferWidth+' × '+gl.drawingBufferHeight+' Pixel · '+(aa?'Kantenglättung aktiv':'Ohne Kantenglättung')+' · '+Math.round(dropped*1000)+' ms verworfen')
}
let lastBearing=null;
function bearing(radians){
 const degrees=Number.isFinite(radians)?Math.round(radians*180/Math.PI):0;
 if(degrees!==lastBearing){$('compass').firstElementChild.style.transform='rotate('+degrees+'deg)';lastBearing=degrees}
}
