// A timed run has its own snapshot. It survives reconfiguration and continued play.
// Keep the ordered samples only for a manual run. The regular JSON stays bounded.
const maxTrace16=200000;
let raw16=null;
let phases11=null,trial10=null,record10=null;
function trace12(){
 const t=record10?.trial,el=$('apTrace');
 $('apPurge').disabled=!!trial10||!(record10||cadence.total);
 el.hidden=!t?.all.frames;
 if(!el.replaceChildren)return;
 el.replaceChildren();
 if(el.hidden)return;
 const heading=document.createElement('h3');
 heading.textContent='P95 je Minute · '+t.all.over250+' Abstände über 250 ms';
 el.append(heading);
 let limit=Math.max(.001,...t.blocks.map(b=>b.p95Ms||0));
 for(const [i,b] of t.blocks.entries()){
  if(!b.frames)continue;
  const row=document.createElement('div');row.className='point';
  row.style.setProperty('--bar',100*b.p95Ms/limit+'%');
  row.textContent='Minute '+(i+1)+' · '+b.p95Ms.toFixed(1)+' ms · '+b.frames+' Werte'+(b.frames<600?' · Kurzprobe':'');
  el.append(row)
 }
 const p=document.createElement('p');
 p.textContent='Spitze '+t.all.maxMs.toFixed(1)+' ms. Balken relativ zur langsamsten Minute.'+(t.all.cpu?' CPU-Szene im Mittel '+t.all.meanCPU[2].toFixed(1)+' ms.':'');
 el.append(p)
}
// Elapsed target and sample coverage are independent.
function quality29(raw,done,blocks){
 let over34=0,over50=0,late=0;
 for(const ms of raw){if(ms>34)over34++;if(ms>50){over50++;late+=ms}}
 return {stop:done?'target':raw.length===maxTrace16?'limit':'interrupted',over34,over50,
   lateMs:+late.toFixed(3),sparseMinutes:blocks.filter(b=>b.frames<600).length}
}
function panel10(){
 trace12();
 const available=!!record10?.frames&&raw16?.length===record10.frames&&!trial10;
 $('allTimes16').disabled=!available;
 label('rawStatus16',available?raw16.length.toLocaleString('de-CH')+' Intervalle · '+record10.trial.blocks.filter(b=>b.frames).length+' Minutenabschnitte.':trial10?'Messung läuft.':'Starte zuerst einen Messlauf.');
 const msg=$('apTrialNote'),save=$('apTrialSave'),start=$('apTrialStart');
 $('brief15').disabled=!record10?.frames;
 $('briefNote15').textContent='';
 save.disabled=!record10?.frames;start.disabled=lost||!!trial10;
 if(trial10){msg.textContent='Messung läuft.';return}
 start.textContent=record10?'Neu starten':'Lauf starten';
 if(!record10){
  msg.textContent='Wähle die Dauer und spiele weiter. Die Pause beendet den Lauf vorzeitig. Für Vergleiche am selben Ort starten und Grafikmodus und Auflösung fest einstellen.';
  return
 }
 const r=record10,t=r.trial;
 const q=t.quality29;
 msg.textContent=(t.complete?'Abgeschlossen':q.stop==='limit'?'Messgrenze erreicht · Teillauf':'Unterbrochen')+' · '+r.activeSeconds.toFixed(1)+' s · '+r.frames+' Abstände · '+t.metres.toFixed(1)+' m · '+t.turnDegrees+'° Drehung.'+
  (r.frames?' Median '+t.all.medianMs.toFixed(1)+' ms · P95 '+t.all.p95Ms.toFixed(1)+' ms im gesamten Lauf.':' Kein Messwert.')+
  (r.frames?' Über 34 ms · '+q.over34+' von '+r.frames+'. Über 50 ms · '+q.over50+' von '+r.frames+' ('+num25(100*q.over50/r.frames,1)+' %). Anteil an der Messzeit · '+num25(100*q.lateMs/Math.max(t.all.ms,.001),1)+' %.':'')+
  (t.complete&&q.sparseMinutes?' Achtung, '+q.sparseMinutes+' von '+t.blocks.length+' Minuten mit weniger als 600 Werten.':'')+
  (t.variable?' Die Bildbedingungen waren variabel.':'')+' Ein neuer Lauf ersetzt diese Messung.'
}
function summary11(b){
 const a=b.values.sort((x,y)=>x-y);
 const round=v=>+v.toFixed(3);
 return {frames:a.length,ms:round(b.ms),over250:b.large,medianMs:a.length?round(percentile(a,.5)):null,p95Ms:a.length?round(percentile(a,.95)):null,maxMs:a.length?round(a[a.length-1]):null,cpu:b.cpu,meanCPU:b.cpu?b.parts.map(v=>round(v/b.cpu)):null}
}
function bucket11(){return {values:[],ms:0,large:0,cpu:0,parts:[0,0,0,0,0,0]}}
function finish10(done){
 if(!trial10)return;
 const t=trial10,r=reportTimes();
 // Sorting block values in place destroys the order. Capture before summary11.
 raw16=t.blocks.flatMap(b=>b.values);
 const all=bucket11();
 for(const b of t.blocks){
  for(const ms of b.values)all.values.push(ms);
  all.ms+=b.ms;all.large+=b.large;all.cpu+=b.cpu;
  for(let i=0;i<6;i++)all.parts[i]+=b.parts[i]
 }
 const blocks=t.blocks.map(summary11);
 r.trial={complete:done,target:t.target,blocks,quality29:quality29(raw16,done,blocks),all:summary11(all),metres:+t.metres.toFixed(2),turnDegrees:Math.round(t.angle*180/Math.PI),start:t.start,animal:t.animal,switched:t.switched,wind:t.wind,day:t.day,variable:!!(t.variable||r.changes||r.autoChanges||automatic||renderer==='auto')};
 record10=r;trial10=null;panel10();
 if(done)tip('Lauf beendet · Bild & Ton → Bildzeiten messen',3)
}
function track10(ms){
 const t=trial10;if(!t)return;
 const w=softOn?softCanvas.width:c.width,h=softOn?softCanvas.height:c.height;
 if(t.width===null){t.width=w;t.height=h}
 t.variable||=t.width!==w||t.height!==h;
 t.metres+=Math.hypot(hero.x-t.x,hero.z-t.z);
 t.angle+=Math.abs(wrap(yaw-t.yaw));
 t.x=hero.x;t.z=hero.z;t.yaw=yaw;t.switched||=isCat!==t.cat;
 const i=Math.max(0,Math.min(t.blocks.length-1,Math.floor((cadence.seconds-ms/1000+1e-8)/60))),b=t.blocks[i];
 b.values.push(ms);b.ms+=ms;if(ms>250)b.large++;
 if(softOn&&phases11){
  b.cpu++;for(let k=0;k<6;k++)b.parts[k]+=phases11[k]
 }
 phases11=null;
 if(cadence.seconds>=t.target-1e-8)finish10(true);
 else if(cadence.total>=maxTrace16){finish10(false);tip('Messgrenze erreicht · Teilmessung verfügbar.',3)}
 else if(cadence.seconds>=t.next){t.next+=t.target===60?15:60;tip('Messung · noch '+Math.ceil(t.target-cadence.seconds)+' Sekunden',1.3)}
}
$('apTrialStart').onclick=()=>{
 if(!dlg.open||trial10||lost)return;
 resetTimes();record10=null;raw16=null;$('archive16').open=false;
 const target=$('apDuration').value==='600'?600:60;
 phases11=null;
 trial10={target,blocks:Array.from({length:target/60},bucket11),next:target===60?15:60,metres:0,angle:0,x:hero.x,z:hero.z,yaw,width:null,height:null,start:stage,cat:isCat,animal:isCat?'cat':'fox',switched:false,wind:S.motionPaused?0:S.wind,day:S.day,variable:false};
 panel10();close();tip('Messung gestartet · '+target+' Sekunden spielen',2)
};
$('apTrialSave').onclick=()=>{if(record10?.frames)downloadTimes(record10,'Messlauf')};
$('allTimes16').onclick=()=>{
 if(!dlg.open||trial10||!record10?.frames||raw16?.length!==record10.frames)return;
 downloadTimes({...record10,fullIntervalsMs:raw16},'Pruefdatei');
 label('rawStatus16','Prüfdatei mit '+raw16.length.toLocaleString('de-CH')+' Intervallen angefordert.')
};
/*BRIEF15*/
$('brief15').onclick=()=>{
 if(!record10?.frames||trial10||!dlg.open)return;
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([brief15Text(record10.trial)],{type:'text/plain;charset=utf-8'}));
 link.href=url;link.download='Aareplay_Bildzeiten.txt';link.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);label('briefNote15','Kurzbericht angefordert. Prüfe deinen Download.')
};
panel10();

$('apPurge').onclick=()=>{
 if(trial10||!dlg.open)return;
 record10=null;raw16=null;phases11=null;$('archive16').open=false;resetTimes();panel10();
 $('apTrialNote').textContent='Messlauf und Zeitfenster entfernt. Gespeicherte Dateien bleiben erhalten.'
};
