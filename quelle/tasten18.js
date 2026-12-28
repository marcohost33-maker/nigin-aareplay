// Free key mapping. The game keeps its fixed action names (the default keys); only the
// step from the pressed key to the action changes. The save file carries the choice along.
const actions18=[['w','Vorwärts'],['s','Zurück'],['a','Links'],['d','Rechts'],['shift','Sprinten'],['b','Weiterlaufen'],[' ','Springen'],['e','Spur · Klettern'],['x','Tier wechseln'],['c','Schleichen'],['q','Spüren'],['g','Folgen'],['m','Karte'],['f','Ruf · Miau'],['arrowleft','Blick links'],['arrowright','Blick rechts'],['arrowup','Blick hoch'],['arrowdown','Blick runter'],['r','Ruhen'],['t','Zentrieren'],['h','Gegenblick'],['v','Vollbild']];
const reserved18=['p','escape','tab','enter','1','2','3','4','meta','control','alt','altgraph','capslock','dead','process','unidentified','contextmenu'];
const names18={' ':'Leertaste',shift:'⇧',arrowleft:'←',arrowright:'→',arrowup:'↑',arrowdown:'↓',backspace:'⌫',delete:'Entf',insert:'Einfg',home:'Pos1',end:'Ende',pageup:'Bild ↑',pagedown:'Bild ↓'};
const keyOf18=new Map(actions18.map(([k])=>[k,k])),actionOf18=new Map(keyOf18);
// Shift turns , into ; and a numpad 4 into an arrow: a chosen key is also remembered by its position.
const codes18=new Map();
let waiting18=null;
function keyName18(raw){return names18[raw]??raw.toUpperCase()}
function hint18(action){return keyName18(keyOf18.get(action)??action)}
// What to press: on a touch screen the name of the button, otherwise the key.
function press24(action,button){return hud.classList.contains('touch')?'«'+button+'»':hint18(action)}
function raw18(e){return codes18.get(e.code)??e.key.toLowerCase()}
// Unassigned default keys do nothing; every other key passes through (P, Esc, 1 to 4).
function action18(raw){return actionOf18.get(raw)??(keyOf18.has(raw)?'':raw)}
function assign18(action,raw){
 if(!keyOf18.has(action)||reserved18.includes(raw)||typeof raw!=='string'||!raw)return null;
 const other=actionOf18.get(raw),before=keyOf18.get(action);
 if(other===action)return action;
 keyOf18.set(action,raw);actionOf18.set(raw,action);
 if(other){keyOf18.set(other,before);actionOf18.set(before,other)}else actionOf18.delete(before);
 return other??''
}
function resetKeys18(arrows=false){
 actionOf18.clear();codes18.clear();for(const [k] of actions18){keyOf18.set(k,k);actionOf18.set(k,k)}
 if(arrows)for(const [a,b] of [['w','arrowup'],['s','arrowdown'],['a','arrowleft'],['d','arrowright']])assign18(a,b)
}
function showKeys18(note=''){
 for(const [k] of actions18){
  const b=$('keys18').querySelector('[data-key="'+(k===' '?'space':k)+'"]'),on=waiting18===k;
  b.querySelector('kbd').textContent=on?'…':hint18(k);b.classList.toggle('waits',on)
 }
 for(const el of document.querySelectorAll('[data-hint]')){const k=el.dataset.hint;el.textContent=k==='walk'?['w','a','s','d'].map(hint18).join(''):k==='space'&&hint18(' ')==='Leertaste'?'␣':hint18(k==='space'?' ':k)}
 for(const b of $('apGrid').children){const k=b.dataset.action;if(k)b.querySelector('kbd').textContent=hint18(k)}
 $('apWho').title='Figur wechseln · '+hint18('x');$('apMission').title='Flusskarte · '+hint18('m');
 label('mapHint18','Freie Welt · '+hint18('m'));label('keyNote18',note)
}
function listen18(action){if(waiting20)listenPad20(waiting20);waiting18=waiting18===action?null:action;showKeys18(waiting18?'Neue Taste drücken. Esc bricht ab.':'')}
// Returns true while the panel consumes the key press.
function captureKey18(e){
 if(!waiting18)return false;
 const raw=e.key.toLowerCase(),title=title18;
 if(raw==='tab'){waiting18=null;showKeys18();return false}
 e.preventDefault();if(e.repeat)return true;
 if(raw==='escape'){waiting18=null;showKeys18('Abgebrochen.');return true}
 const action=waiting18,other=e.shiftKey&&raw!=='shift'?null:assign18(action,raw);
 if(other===null){label('keyNote18','Diese Taste ist fest vergeben. Bitte eine andere drücken.');return true}
 if(e.code)codes18.set(e.code,raw);
 waiting18=null;showKeys18(title(action)+': '+hint18(action)+(other&&other!==action?' · '+title(other)+' liegt jetzt auf '+hint18(other):'')+'.');
 return true
}
for(const [k,name] of actions18){
 const b=document.createElement('button'),key=document.createElement('kbd'),text=document.createElement('span');
 b.dataset.key=k===' '?'space':k;text.textContent=name;b.append(text,key);b.onclick=()=>listen18(k);$('keys18').append(b)
}
$('keysArrows18').onclick=()=>{waiting18=null;resetKeys18(true);showKeys18('Laufen mit den Pfeiltasten, umsehen mit WASD.')};
$('keysReset18').onclick=()=>{waiting18=null;resetKeys18();showKeys18('Standard wiederhergestellt.')};
$('mapping18').ontoggle=()=>{if(waiting18&&!$('mapping18').open){waiting18=null;showKeys18()}};
// Fill in the key caps once at start; until then the list showed empty ones.
showKeys18();

// The same for gamepad buttons, named as on an Xbox pad. Start stays pause, the sticks can only trade places.
const padNames20=['A','B','X','Y','LB','RB','LT','RT','Select','Start','L3','R3','↑','↓','←','→'];
const padBase20=[[' ',0],['e',1],['q',2],['r',3],['c',4],['shift',5],['x',8],['f',10],['t',11],['g',12],['b',13],['m',-1],['h',-1]];
const padOf20=new Map(padBase20),title18=k=>actions18.find(v=>v[0]===k)[1];
let waiting20=null,armed20=false;
function assignPad20(action,i){
 const before=padOf20.get(action),other=padBase20.map(v=>v[0]).find(k=>k!==action&&padOf20.get(k)===i);
 padOf20.set(action,i);if(other)padOf20.set(other,before);return other??''
}
function showPads20(note=''){
 for(const b of $('pads20').children){const k=b.dataset.pad,i=padOf20.get(k),on=waiting20===k;b.querySelector('kbd').textContent=on?'…':padNames20[i]??'–';b.classList.toggle('waits',on)}
 label('padNote20',note)
}
function listenPad20(action){
 waiting20=waiting20===action?null:action;const pad=padNow21();
 // A pad only appears with its first press. That press already counts.
 armed20=!pad;if(waiting20&&waiting18)listen18(waiting18);
 showPads20(waiting20?'Knopf am Gamepad drücken. Esc bricht ab.':'')
}
// Runs once per animation frame while the menu is open. True while it consumes the buttons.
function capturePad20(pad){
 if(waiting20===null)return false;
 const i=pad.buttons.findIndex(b=>b.pressed);
 if(i<0){armed20=true;return true}
 if(!armed20)return true;
 armed20=false;
 if(i===9||i>15){label('padNote20','Dieser Knopf ist fest vergeben. Bitte einen anderen drücken.');return true}
 const action=waiting20,other=assignPad20(action,i),left=other&&padOf20.get(other);waiting20=null;
 showPads20(title18(action)+': '+padNames20[i]+(other?' · '+title18(other)+(left<0?' hat jetzt keinen Knopf':' liegt jetzt auf '+padNames20[left]):'')+'.');
 return true
}
function stopListen18(){const on=waiting18||waiting20;if(waiting18)listen18(waiting18);if(waiting20)listenPad20(waiting20);return !!on}
for(const [k] of padBase20){
 const b=document.createElement('button'),key=document.createElement('kbd'),text=document.createElement('span');
 b.dataset.pad=k;text.textContent=title18(k);b.append(text,key);b.onclick=()=>listenPad20(k);$('pads20').append(b)
}
$('padsReset20').onclick=()=>{waiting20=null;for(const [k,i] of padBase20)padOf20.set(k,i);swapSticks21(false);showPads20('Standard wiederhergestellt.')};
$('padMap20').ontoggle=()=>{if(waiting20&&!$('padMap20').open)listenPad20(waiting20)};
showPads20();
// What differs from the standard, for the save file. Null while nothing does.
function mapping20(){
 const keys=actions18.map(([k])=>[k,keyOf18.get(k)]).filter(([k,v])=>k!==v),pads=padBase20.map(([k])=>[k,padOf20.get(k)]).filter(([k,v],i)=>v!==padBase20[i][1]);
 return keys.length||pads.length||swapped21||latch22?{keys,codes:[...codes18].filter(([,raw])=>actionOf18.has(raw)),pads,...swapped21&&{sticks:true},...latch22&&{latch:true}}:null
}
// Revision 4 knows neither swapped sticks nor walking on, revision 5 only the sticks, revision 6 both.
const level22=m=>m.latch||m.keys.concat(m.pads).some(v=>v[0]==='b')?6:m.sticks?5:4;
// A file is outside input: every action known, every key and button free and used once.
function checkMapping20(m,level){
 const bad=()=>{throw Error('Ungültige Tastenbelegung.')},pairs=v=>Array.isArray(v)&&v.length<=40&&v.every(q=>Array.isArray(q)&&q.length===2);
 if(!m||!pairs(m.keys)||!pairs(m.codes)||!pairs(m.pads)||['sticks','latch'].some(k=>k in m&&m[k]!==true)||(level===7?level22(m)>6:level22(m)!==level)||new Set(m.keys.map(v=>v[0])).size!==m.keys.length||new Set(m.pads.map(v=>v[0])).size!==m.pads.length)bad();
 const keys=new Map(actions18.map(([k])=>[k,k])),pads=new Map(padBase20);
 if(level<6){keys.delete('b');pads.delete('b')}
 for(const [k,v] of m.keys){if(!keys.has(k)||typeof v!=='string'||!v||v.length>20||v!==v.toLowerCase()||reserved18.includes(v))bad();keys.set(k,v)}
 for(const [k,v] of m.pads){if(!pads.has(k)||!Number.isInteger(v)||v<-1||v>15||v===9)bad();pads.set(k,v)}
 const used=[...pads.values()].filter(v=>v>=0),raws=new Set(keys.values());
 if(raws.size!==keys.size||new Set(used).size!==used.length)bad();
 for(const [code,raw] of m.codes)if(typeof code!=='string'||!/^[A-Za-z0-9]{1,24}$/.test(code)||!raws.has(raw))bad();
 return {keys:m.keys,codes:m.codes,pads:m.pads,...m.sticks&&{sticks:true},...m.latch&&{latch:true}}
}
// In an older file B or the lower cross button may belong to another action. That choice wins, and walking on
// moves to a key or button the file leaves free.
function make22(all,home){
 const taken=new Set([...all].filter(([k])=>k!=='b').map(v=>v[1]));
 if(taken.has(all.get('b')))all.set('b',(home===13?padBase20:actions18).map(v=>home===13?v[1]:v[0]).find(v=>v!==-1&&!taken.has(v))??-1)
}
function useMapping20(m){
 stopListen18();resetKeys18();actionOf18.clear();
 for(const [k,v] of m.keys)keyOf18.set(k,v);make22(keyOf18,'b');for(const [k,v] of keyOf18)actionOf18.set(v,k);for(const [c,raw] of m.codes)codes18.set(c,raw);
 for(const [k,i] of padBase20.concat(m.pads))padOf20.set(k,i);make22(padOf20,13);
 swapSticks21(!!m.sticks);setLatch22(!!m.latch);showKeys18();showPads20()
}
