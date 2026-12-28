// Standalone save. Preserve the exact revision 1 wire format for R22A. Revision 4 is revision 3 plus
// a changed key or button mapping, revision 5 the same with the sticks swapped. A file always takes the
// lowest revision that holds it, so older versions read what they can. Revision 6 adds walking on without
// holding: its key, its button and the switch. Revision 7 adds the butterfly book, revision 8 the talents and
// the dogs left behind.
function body8(marks,bonus,animal){
 if(!Number.isInteger(marks)||marks<0||marks>6||!Number.isInteger(bonus)||bonus<0||bonus>7||!['fox','cat'].includes(animal))throw Error('Unbekannter Spielstand.');
 return {type:'NIGIN-Aareplay',revision:2,marks,bonus,animal}
}
async function checksum8(body){
 if(!globalThis.crypto?.subtle)throw Error('SHA-256 ist hier gesperrt. Für die Zeichen bleibt der Uferbuch-Export verfügbar.');
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(body)));
 return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
}
async function encode8(body){return JSON.stringify({...body,sha256:await checksum8(body)})}
async function decode8(file){
 if(!file||file.size<1||file.size>512)throw Error('Unbekannte Dateigrösse.');
 const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
 for(let i=0;i<=6;i++)if(raw===markText(i))return {marks:i,bonus:0,animal:i%2?'cat':'fox',revision:1};
 let obj;try{obj=JSON.parse(raw)}catch{}
 if(obj?.type!=='NIGIN-Aareplay'||obj.revision!==2)throw Error('Unbekannter Uferstand.');
 const body=body8(obj.marks,obj.bonus,obj.animal);
 if(raw!==await encode8(body))throw Error('Datei verändert oder beschädigt. Der aktuelle Stand bleibt erhalten.');
 return body
}
function offer8(name,content){
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:'application/json'}));
 link.href=url;link.download=name+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
$('apBackup').onclick=async()=>{
 const ticket=++revision;
 pending=null;$('apLoad').textContent='Stand laden';
 try{
  const exact=stable15(),snapshot=save13();
  const encoded=await encode8(snapshot);
  if(ticket!==revision||!dlg.open)return;
  offer8('Aareplay_Spielstand_'+stage+'_von_6',encoded);
  label('apStatus',(exact?'Ort gesichert · ':'Fortsetzung an der Station · ')+'Figur und '+logsCleared.size+' von 3 Sprüngen angefordert.')
 }catch(e){if(ticket===revision&&dlg.open)label('apStatus',e.message)}
};
function station15(n){
 const z=n?jobs[n-1].z+1:144;return {x:apRoad(z),z}
}
function stable15(){return !hero.perch&&!climb&&!hero.trunk&&!hero.air&&!logAt(hero.x,hero.z)&&!!free23(hero.x,hero.z)}
function save13(){
 const place=spot20(),map=mapping20(),book=book23.some(Boolean),grown=flights25>0||add25.some(l=>l.some(Boolean));
 return map||book||grown?{...place,revision:grown?8:book?7:level22(map),...map&&{map},...book&&{falter:[...book23]},...grown&&{talente:add25.map(l=>[...l]),flucht:flights25}}:place
}
function spot20(){
 const b=body8(stage,[...logsCleared].reduce((m,i)=>m|(1<<i),0),isCat?'cat':'fox');
 if(!stable15()){
  const p=station15(stage);
  if(!valid(p.x,p.z)||logAt(p.x,p.z))throw Error('Bitte zuerst auf sicherem Boden landen.');
  return {...b,revision:3,...p,yaw:.09,quest:quest13}
 }
 // On a rock or a bough the place on the ground beside it is kept.
 return {...b,revision:3,...free23(hero.x,hero.z),yaw:wrap(yaw),quest:quest13}
}
async function decode13(file){
 if(!file||file.size<1||file.size>2048)throw Error('Unbekannte Dateigrösse.');
 const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
 let n;try{n=JSON.parse(raw)}catch{}
 if(![3,4,5,6,7,8].includes(n?.revision))return decode8(file);
 const {x,z,yaw,quest}=n;
 if(!open23(x,z)||logAt(x,z)||!free23(x,z)||!Number.isFinite(yaw)||Math.abs(yaw)>Math.PI||typeof quest!=='boolean')throw Error('Ungültiger Ort oder Blickwinkel.');
 const b={...body8(n.marks,n.bonus,n.animal),revision:n.revision,x,z,yaw,quest};if(n.revision>3&&(n.revision<7||'map' in n))b.map=checkMapping20(n.map,n.revision);
 if(n.revision===7||n.revision===8&&'falter' in n){
  if(!Array.isArray(n.falter)||n.falter.length!==6||!n.falter.every(v=>Number.isInteger(v)&&v>=0&&v<=9999)||!n.falter.some(Boolean))throw Error('Ungültiges Falterbuch.');
  b.falter=[...n.falter]
 }
 if(n.revision===8){
  // Never more points than this very game has earned, and no talent beyond its top.
  const bonus=[0,1,2].filter(i=>n.bonus&(1<<i)).length,most=Number.isInteger(n.flucht)&&n.flucht>=0&&n.flucht<=9999?points25(n.marks,bonus,b.falter||[],n.flucht):-1;
  if(!Array.isArray(n.talente)||n.talente.length!==2||!n.talente.every((l,i)=>Array.isArray(l)&&l.length===10&&l.every((v,k)=>Number.isInteger(v)&&v>=0&&base25[i][k]+v<=TOP25)&&l.reduce((a,b)=>a+b,0)<=most)||!n.flucht&&!n.talente.flat().some(Boolean))throw Error('Ungültige Talente.');
  b.talente=n.talente.map(l=>[...l]);b.flucht=n.flucht
 }
 if(raw!==await encode8(b))throw Error('Spielstand verändert oder beschädigt.');
 return b
}
