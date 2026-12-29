// Compare completed device probes only. No storage, clock, device identity or network.
function capture30(list,profile,broken){
 const scope=profile.scope??(list?.length===3?'cpu':'all');
 if(!['all','light','full','cpu'].includes(scope)||list?.length!==(scope==='all'?9:3))return null;
 if(broken||!Array.isArray(list)||![3,9].includes(list.length))return null;
 const rows=[];
 for(const [mode,name] of modes20){
  if(scope!=='all'&&mode!==scope)continue;
  for(const [view] of views20){
   const q=list.find(v=>v?.mode===mode&&v.view===view);
   if(!q||q.used!==mode||!/^[1-9]\d* × [1-9]\d*$/.test(q.size)||!Array.isArray(q.work)||q.work.length<3||
      !q.work.every(v=>Number.isFinite(v)&&v>0))return null;
   const work=q.work.slice(),a=work.slice().sort((x,y)=>x-y);
   rows.push({mode,view,size:q.size,work,median:percentile(a,.5),p95:percentile(a,.95)})
  }
 }
 return {profile:{...profile},rows}
}
function compare30(a,b){
 const fail=reason=>({reason,rows:[]});
 for(const [k,name] of [['animal','Tier'],['scope','Prüfumfang'],['body','Tiergrösse'],['light','Licht'],['wind','Wind'],['motion','Bewegung'],['quality','Auflösung'],['width','Fensterbreite'],['height','Fensterhöhe'],['scale','Testdauer']]){
  if(a.profile[k]!==b.profile[k])return fail(name)
 }
 if(a.rows.length!==b.rows.length)return fail('Grafikmodi');
 const rows=[];
 for(const [i,x] of a.rows.entries()){
  const y=b.rows[i];
  if(x.mode!==y.mode||x.view!==y.view||x.size!==y.size)return fail('Grafikmodus oder Bildgrösse');
  rows.push({mode:x.mode,view:x.view,before:x.median,after:y.median,
   deltaPct:100*(y.median-x.median)/x.median,short:Math.min(x.work.length,y.work.length)<20})
 }
 return {reason:'',rows}
}
let reference30=null,latest30=null;
function showPair30(reason=''){
 const root=$('pair30'),host=$('rows30');
 root.hidden=!reference30&&!reason;
 host.replaceChildren();
 $('save30').disabled=!latest30;
 $('clear30').disabled=!reference30;
 $('use30').disabled=!latest30||latest30===reference30;
 let note=reason;
 if(!note&&reference30&&reference30===latest30)note='Erster Lauf gemerkt. Spiele eine Weile und prüfe das Gerät dann nochmals mit denselben Einstellungen.';
 if(!note&&reference30&&latest30&&reference30!==latest30){
  const result=compare30(reference30,latest30);
  if(result.reason)note='Kein Vergleich · '+result.reason+' geändert. Der erste Lauf bleibt erhalten.';
  else{
   note='Median in ms · kürzer ist besser. Die Prozentzahl zeigt die Änderung gegenüber dem ersten Lauf.';
   if(result.rows.some(r=>r.short))note+=' Kurzprobe · mindestens eine Ansicht hat weniger als 20 Bilder.';
   let mode='';
   for(const row of result.rows){
    if(row.mode!==mode){
     mode=row.mode;const h=document.createElement('h4');h.textContent=modes20.find(v=>v[0]===mode)[1];host.append(h)
    }
    const li=document.createElement('div'),value=document.createElement('strong'),diff=document.createElement('span');
    value.textContent=text20(row.before)+' → '+text20(row.after)+' ms';
    const d=+row.deltaPct.toFixed(1);
    diff.textContent=(d>0?'+':'')+text20(d)+' %';
    li.append(row.view,value,diff);host.append(li)
   }
  }
 }
 label('message30',note)
}
function finishPair30(t,broken){
 latest30=capture30(t.list,t.profile30,broken);
 if(!reference30&&latest30)reference30=latest30;
 showPair30(latest30?'':'Kein vollständiger Lauf.'+(reference30?' Der erste Lauf bleibt erhalten.':''))
}
$('use30').onclick=()=>{if(latest30){reference30=latest30;showPair30()}};
$('clear30').onclick=()=>{
 reference30=latest30=null;showPair30();$('text20').value='';label('copied20','');label('verdict20','');
 $('result20').hidden=true;$('start20').focus()
};
$('save30').onclick=()=>{
 if(!latest30||!reference30)return;
 const second=latest30!==reference30?latest30:null;
 downloadTimes({schema:'aareplay.device.v2',version:'@STAND@',first:reference30,second,
  comparison:second?compare30(reference30,second):null},'Geraetepruefung')
};
