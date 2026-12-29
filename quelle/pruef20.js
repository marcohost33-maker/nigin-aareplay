// Device check: one button, three fixed views in every graphics mode. A picture counts once it is
// finished: reading back one pixel waits for the graphics card. Drawing rests before each series, so
// no backlog leaks from one into the next. The game stands still, nothing is stored or sent.
const views20=[['Kiesweg',apRoad(144),144,.09,.215,6.3],['Atelierhaus',XA31.home.x+9,XA31.home.z+10,-.5,.16,7],['Weitblick',places13[1].x,places13[1].z,2.9,.3,12]];
const modes20=[['light','Leicht'],['full','Detail'],['cpu','CPU']];
let check20=null,span20=1;
const text20=(v,n=1)=>v.toFixed(n).replace('.',',');
if(cpuOnly){$('mode31').value='cpu';$('mode31').disabled=true}
function begin20(){
 if(!dlg.open||check20||lost)return;
 const scope=cpuOnly?'cpu':$('mode31').value;
 if(!['all','light','full','cpu'].includes(scope))return;
 const list=[];
 for(const [mode,name] of modes20)if(scope==='all'||mode===scope)for(const view of views20)list.push({mode,name,view:view[0],spot:view,work:[],used:''});
 close();
 check20={profile30:{animal:isCat?'cat':'fox',scope,body:isCat?sc:FOX19.sc,light:S.day,wind:S.motionPaused?0:S.wind,motion:!S.motionPaused,
  quality:S.quality,width:innerWidth,height:innerHeight,scale:span20},list,at:0,phase:'rest',since:0,seen:0,tick:0,turn:0,gaps:[],pixel:new Uint8Array(4),
  keep:{windClock:S.time,rush23,level23,hero,yaw,pitch,zoom,climb,renderer,autoSlow,automatic,reach18,pace19,lift25,rise25,settle18}};
 climb=null;automatic=false;hud.hidden=true;$('check20').hidden=false;place20();$('stop20').focus({preventScroll:true})
}
function place20(){
 const t=check20,q=t.list[t.at],[,x,z,a,b,far]=q.spot;
 hero=fresh(x,z);hero.gait=isCat?GAIT18:FOX19;yaw=hero.h=a;pitch=b;zoom=far;renderer=q.mode;autoSlow=false;reach18=1;pace19=0;lift25=0;rise25=0;settle18=0;
 rush23=0;S.time=0;S.velocity=[0,0];S.heading=a;level23=hero.y;
 S.p=[hero.x,hero.y,hero.z];Object.assign(t,{phase:'rest',since:0,seen:0,tick:0,turn:a});
 label('step20','Gerät wird geprüft · '+(t.at+1)+' von '+t.list.length)
}
// Called for every animation callback, before anything is drawn. True means: leave the picture alone.
function hold20(){
 const t=check20,now=performance.now();
 if(!t.since)t.since=now;
 if(t.phase==='rest'){
  if(t.tick)t.gaps.push(now-t.tick);t.tick=now;
  if(now-t.since<300*span20)return true;
  t.phase='warm';t.since=now;t.tick=0
 }
 t.start=now;return false
}
// The animal walks a small circle and the view swings a little: fast and slow devices see the same.
function walk20(dt){
 const t=check20,a=(t.turn+=dt*1.5),base=t.list[t.at].spot[3];
 yaw=base+.18*Math.sin(a*.6);move(hero,Math.sin(a)*1.52*dt,-Math.cos(a)*1.52*dt,dt);planPaws(hero);
 S.p=[hero.x,hero.y,hero.z];S.velocity=[hero.vx,hero.vz];S.heading=yaw
}
function shown20(){
 const t=check20,q=t.list[t.at];
 if(!softOn)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,t.pixel);
 const now=performance.now(),w=softOn?softCanvas.width:c.width,h=softOn?softCanvas.height:c.height;
 if(t.phase==='warm'){
  // Shaders, buffers and caches settle first.
  if(++t.seen<4||now-t.since<300*span20)return;
  Object.assign(t,{phase:'run',since:now});q.used=renderStatus();q.size=w+' × '+h;return
 }
 q.work.push(now-t.start);
 const ms=now-t.since;
 if(q.size!==w+' × '+h||q.used!==renderStatus()){end20('Bildgrösse oder Grafikmodus hat sich geändert.');return}
 // Slow devices get up to twelve seconds for five pictures. Three are the least a median is given for, so three are always
 // taken, however long they need; the text names the count.
 if(q.work.length<3||(q.work.length<5?ms<12000:ms<1800*span20||q.work.length<12&&ms<4000*span20))return;
 if(++t.at<t.list.length)place20();else end20('')
}
function end20(broken){
 const t=check20;if(!t)return;
 check20=null;S.time=t.keep.windClock;({rush23,level23,hero,yaw,pitch,zoom,climb,renderer,autoSlow,automatic,reach18,pace19,lift25,rise25,settle18}=t.keep);
 S.p=[hero.x,hero.y,hero.z];S.velocity=[hero.vx,hero.vz];S.heading=yaw;
 $('check20').hidden=true;hud.hidden=false;last=null;accumulator=0;
 const r=report20(t,broken);menu();selectTab(2);finishPair30(t,broken);
 $('result20').hidden=false;label('verdict20',r.verdict);$('text20').value=r.text;$('text20').rows=r.text.split('\n').length;label('copied20','');
 $('result20').focus({preventScroll:true});$('result20').scrollIntoView({block:'nearest'})
}
function report20(t,broken){
 const rows=t.list.filter(q=>q.work.length>=3).map(q=>{const a=q.work.slice().sort((x,y)=>x-y);return {...q,n:a.length,mid:percentile(a,.5),slow:percentile(a,.95)}});
 const gaps=t.gaps.sort((a,b)=>a-b),beat=gaps.length>8?percentile(gaps,.5):0;
 const lines=['Aareplay @STAND@ · Gerät prüfen'+(broken?' · unvollständig: '+broken:'')],best=[];
 lines.push(beat?'Ruhephase rund '+Math.round(1000/beat)+' Animationsaufrufe/s':'Ruhetakt nicht gemessen','Testszene · Zeit in ms inkl. Grafikabfrage, Median / P95 (Anzahl)');
 for(const [mode,name] of modes20){
  const own=t.list.filter(q=>q.mode===mode);if(!own.length)continue;
  const ok=rows.filter(q=>q.mode===mode&&q.used===mode&&q.mid>0);
  if(ok.length)lines.push(name+' · '+ok[0].size);
  for(const q of own){
   const r=ok.find(v=>v.view===q.view);
   lines.push((ok.length?'  ':name+' · ')+q.view+'  '+(r?text20(r.mid)+' / '+text20(r.slow)+' ('+r.n+')':'nicht gemessen'))
  }
  if(ok.length===own.length)best.push({name,slow:Math.max(...ok.map(q=>q.slow)),rank:{full:0,light:1,cpu:2}[mode]})
 }
 best.sort((a,b)=>a.rank-b.rank);
 const fair=best.sort((a,b)=>a.slow-b.slow)[0];
 let verdict=broken?'Die Prüfung ist unvollständig. '+broken:!fair?'Hier liess sich nichts messen.':
  '«'+fair.name+'» · höchster P95 der drei Ansichten '+text20(fair.slow)+' ms.'+
  (best.length>1?' Das ist der niedrigste dieser Vergleichswerte.':'')+' Die Prüfung misst keine Bildschirmfrequenz.';
 if(rows.some(q=>q.n<20))verdict+=' Kurzprobe. Bei weniger als 20 Bildern entspricht P95 dem Maximum.';

 lines.push('Ergebnis: '+verdict,'Gerät und Browser: ');
 return {verdict,text:lines.join('\n')}
}
$('start20').onclick=begin20;
$('stop20').onclick=()=>end20('Abgebrochen.');
$('copy20').onclick=async()=>{
 const el=$('text20');let ok=false;
 try{await navigator.clipboard.writeText(el.value);ok=true}catch{el.focus();el.select();try{ok=document.execCommand('copy')}catch{}}
 label('copied20',ok?'Kopiert. Ergänze noch Gerät und Browser.':'Kopieren ist hier gesperrt. Der Text ist markiert.')
};
addEventListener('resize',()=>{
 const p=check20?.profile30;
 if(p&&(p.width!==innerWidth||p.height!==innerHeight))end20('Fenstergrösse geändert.')
});
