// Intervals between actual animation callbacks. Exclude the first frame after a pause.
const cadence={all:[],next:0,seconds:0,total:0,changes:0,large:0};
let pictureURL='',photoSerial=0,resize39=false;
function percentile(arr,q){return arr[Math.ceil(arr.length*q)-1]}
function timeSample(ms){
 if(!Number.isFinite(ms)||ms<=0)return;
 record28(ms);
 let t=cadence;
 t.total++;t.seconds+=ms/1000;if(ms>250)t.large++;
 t.all[t.next]=ms;t.next=(t.next+1)%3600;
 track10(ms);
 const next=pace22.add(ms,{q:S.quality,top:top22(),floor:floor22(),soft:autoSlow,res:automatic,cpu:renderer==='auto'&&!cpuOnly&&!cpuFailure});
 // A new size clears the canvas, and this runs after drawing. So the size follows right before the next picture is drawn.
 if(next?.q!==undefined&&next.q!==S.quality){S.quality=next.q;t.changes++;resize39=true}
 if(next?.soft!==undefined){autoSlow=next.soft;renderSwaps++;updateMode()}
 if(!autoSlow)told22=false;
 else if(!told22&&!pace22.trying){told22=true;tip('CPU-Ansicht aktiv · Grafikmodus im Menü',2.1)}
}
// Behind an open menu nothing is drawn. A new size empties the canvas, so the same view is painted once more: no step, no time, no camera move.
let drawn40=false,still40=false,keep40=null;
function stale40(){return still40=dlg.open&&!lost&&drawn40&&c.empty40===true}
// The other format may pull the camera in or fade a tree. Put its springs back afterwards, so turning back shows the old view.
function camera40(){
 keep40=[lift25,rise25,settle18,reach18,pace19,veil18.leaves,veil18.bark];
 return camera(1e-6)
}
function restore40(){[lift25,rise25,settle18,reach18,pace19,veil18.leaves,veil18.bark]=keep40}
function fit39(){const due=resize39;resize39=false;return due}
function reportTimes(){
 const t=cadence,a=t.all.slice().sort((x,y)=>x-y);
 return {session28:summary28(),cpuOnly,cpuLifetime:{...cpuStats},skinContext:{...skinStats},stream:streamInfo(),over20Window:a.filter(v=>v>20).length,over50Window:a.filter(v=>v>50).length,renderer:renderStatus(),softFaces:lastSoftFaces,requested:renderer,changes:renderSwaps,version:'Aareplay-@STAND@',mode:automatic?'auto':'fixed',width:softOn?softCanvas.width:c.width,height:softOn?softCanvas.height:c.height,quality:S.quality,activeSeconds:+t.seconds.toFixed(2),frames:t.total,windowSize:a.length,medianMs:percentile(a,.5)??null,p95Ms:percentile(a,.95)??null,p99Ms:percentile(a,.99)??null,over100Window:a.filter(v=>v>100).length,intervalsMs:t.all.length<3600?t.all.slice():t.all.slice(t.next).concat(t.all.slice(0,t.next)),over250ms:t.large,autoChanges:t.changes,discardedMs:Math.round(dropped*1000)}
}
function showTimes(){
 const d=reportTimes();showRun28(d);$('apPurge').disabled=!!trial10||!(record10||d.frames);
 $('apTimes').textContent=(d.windowSize?d.activeSeconds.toFixed(1)+' s aktiv · letzte '+d.windowSize+' Bildabstände · Median '+d.medianMs.toFixed(1)+' ms · '+(d.windowSize>=600?'P95 '+d.p95Ms.toFixed(1)+' ms · P99 '+d.p99Ms.toFixed(1)+' ms':'Kurzprobe, für P95 mindestens 600 Abstände sammeln')+' · '+d.over250ms+' über 250 ms im Lauf.':'Laufe ein Stück, um Bildzeiten zu messen.')+' Aktuell '+Math.round(S.quality*100)+' % · '+d.autoChanges+' automatische Anpassungen.'
}
function resetTimes(){
 long28=freshTimes28();
 Object.assign(cadence,{all:[],next:0,seconds:0,total:0,changes:0,large:0});renderSwaps=0;dropped=0;last=null;accumulator=0;showTimes()
}
$('apClearTime').onclick=resetTimes;
$('apTimeSave').onclick=()=>{const r=reportTimes();if(r.frames)downloadTimes(r,'Bildzeiten');else $('apTimes').textContent='Noch keine Messwerte. Spiele kurz weiter.'};
function downloadTimes(r,name){
 const url=URL.createObjectURL(new Blob([JSON.stringify(r,null,r.fullIntervalsMs?0:2)],{type:'application/json'})),a=document.createElement('a');
 a.href=url;a.download='Aareplay_@STAND@_'+name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
};
/*MINUTE10*/
/*PRUEF20*/
function forgetPhoto(){
 photo=false;photoSerial++;
 const link=$('apPicture');link.hidden=true;link.removeAttribute('href');
 if(pictureURL)URL.revokeObjectURL(pictureURL);
 pictureURL='';$('apTake').disabled=false;$('apCameraInfo').textContent=''
}
$('apTake').onclick=()=>{
 forgetPhoto();
 if(lost){$('apCameraInfo').textContent='Grafik ist unterbrochen.';return}
 photo=true;$('apTake').disabled=true;$('apCameraInfo').textContent='Foto entsteht …'
};
function present(now,hadLast,elapsed){
 drawn40=true;c.empty40=false;
 if(still40){still40=false;restore40();last=null;accumulator=0;return}
 if(check20){shown20();return}
 if(photo){
  photo=false;last=null;accumulator=0;
  const serial=photoSerial,done=blob=>{
   if(serial!==photoSerial||!dlg.open)return;
   $('apTake').disabled=false;
   if(!blob){$('apCameraInfo').textContent='Foto nicht verfügbar.';return}
   const link=$('apPicture');
   link.href=pictureURL=URL.createObjectURL(blob);
   link.download='Aareplay_'+(isCat?'Digi Cat':'Nigin')+'_'+stage+'.png';
   link.hidden=false;$('apCameraInfo').textContent='Foto bereit. Vor dem Weiterspielen speichern.'
  };
  try{(softOn?softCanvas:c).toBlob(done,'image/png')}catch{done(null)}
  return
 }
 if(hadLast&&!dlg.open&&!document.hidden&&document.hasFocus())timeSample(elapsed*1000)
}
