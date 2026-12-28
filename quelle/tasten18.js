// Free key mapping. The game keeps its fixed action names (the default keys); only the
// step from the pressed key to the action changes. Session only: nothing is stored.
const actions18=[['w','Vorwärts'],['s','Zurück'],['a','Links'],['d','Rechts'],['shift','Sprinten'],[' ','Springen'],['e','Spur · Klettern'],['x','Tier wechseln'],['c','Schleichen'],['q','Spüren'],['g','Folgen'],['m','Karte'],['f','Ruf · Miau'],['arrowleft','Blick links'],['arrowright','Blick rechts'],['arrowup','Blick hoch'],['arrowdown','Blick runter'],['r','Ruhen'],['t','Zentrieren'],['h','Gegenblick'],['v','Vollbild']];
const reserved18=['p','escape','tab','enter','1','2','3','4','meta','control','alt','altgraph','capslock','dead','process','unidentified','contextmenu'];
const names18={' ':'Leertaste',shift:'⇧',arrowleft:'←',arrowright:'→',arrowup:'↑',arrowdown:'↓',backspace:'⌫',delete:'Entf',insert:'Einfg',home:'Pos1',end:'Ende',pageup:'Bild ↑',pagedown:'Bild ↓'};
const keyOf18=new Map(actions18.map(([k])=>[k,k])),actionOf18=new Map(keyOf18);
// Shift turns , into ; and a numpad 4 into an arrow: a chosen key is also remembered by its position.
const codes18=new Map();
let waiting18=null;
function keyName18(raw){return names18[raw]??raw.toUpperCase()}
function hint18(action){return keyName18(keyOf18.get(action)??action)}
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
function listen18(action){waiting18=waiting18===action?null:action;showKeys18(waiting18?'Neue Taste drücken. Esc bricht ab.':'')}
// Returns true while the panel consumes the key press.
function captureKey18(e){
 if(!waiting18)return false;
 const raw=e.key.toLowerCase(),title=k=>actions18.find(v=>v[0]===k)[1];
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
$('mapping18').ontoggle=()=>{if(waiting18){waiting18=null;showKeys18()}};
// Fill in the key caps once at start; until then the list showed empty ones.
showKeys18();
