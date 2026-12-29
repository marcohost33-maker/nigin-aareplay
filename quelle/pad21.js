// The menu, the map and the device check by gamepad. These buttons are fixed whatever the game mapping
// says, so that a bad mapping can always be undone: the cross or the walking stick moves the focus,
// A chooses, B goes back, LB and RB change the tab, the other stick scrolls. On the map the walking
// stick moves the picture, LB and RB zoom and A takes the centre.
let swapped21=false;
const nav21={down:null,id:'',way:'',next:0,last:0};
// A slot and model can be reused between frames. Observe events and polling gaps.
let slot28=null,neutral28=true,padSprint28=false,padJump28=false;
function detach28(){
 if(!slot28)return;
 slot28=null;neutral28=true;activePad=null;oldButtons=[];padReady=false;
 Object.assign(nav21,{id:'',down:null,way:'',next:0,last:0});
 const stopped=walk22?.fromPad||guidedByPad28;
 if(padJump28){jump=0;padJump28=false}
 if(walk22?.fromPad)stopWalk22();
 if(stopped&&!dlg.open&&!check20)tip('Gamepad getrennt · Lauf angehalten.',2.5);
 if(guidedByPad28)stopGuide();
 if(padSprint28)sprint22=padSprint28=false;
 if(waiting20!==null){waiting20=null;armed20=false;showPads20('Verbindung getrennt. Belegung unverändert.')}
}
addEventListener('gamepaddisconnected',e=>{
 if(slot28&&e.gamepad?.index===slot28.index)detach28()
});
function padNow21(){
 let p;
 try{p=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.mapping==='standard'&&g.connected!==false)}catch{}
 if(slot28&&(!p||p.index!==slot28.index||p.id!==slot28.id))detach28();
 if(!p)return;
 slot28??={index:p.index,id:p.id};
 if(neutral28){
  if(p.buttons.some(b=>b.pressed)||!p.axes.every(a=>Math.abs(a)<=.17))return;
  neutral28=false
 }
 return p
}
// Buttons that went down since the last look. What is held while the menu opens has to be let go first.
function pressed21(pad){
 const now=new Set(pad.buttons.flatMap((b,i)=>b.pressed?[i]:[])),old=nav21.id===pad.index+'|'+pad.id?nav21.down:null;
 nav21.down=now;nav21.id=pad.index+'|'+pad.id;return old?[...now].filter(i=>!old.has(i)):[]
}
function menuPad21(pad){
 // Opening the menu mid-run must not scroll, move the focus or change a map.
 if(nav21.down===null&&(pad.buttons.some(b=>b.pressed)||pad.axes.some(a=>Math.abs(a)>.17)))return;
 const press=pressed21(pad),now=performance.now(),dt=Math.min(.05,(now-nav21.last)/1000),map=dlg.classList.contains('mapOpen');nav21.last=now;
 if(capturePad20(pad)||lost||!document.hasFocus()){nav21.way='';return}
 const axis=i=>{const a=pad.axes[i]||0;return Math.abs(a)>.17?a:0},walk=swapped21?2:0,x=axis(walk),y=axis(walk+1),roll=axis((2-walk)+1),held=i=>!!pad.buttons[i]?.pressed;
 if(press.length||x||y||roll||held(12)||held(13)||held(14)||held(15))dlg.classList.add('pad21');
 if(press.includes(9)){close();return}
 if(press.includes(1)){if(!stopListen18())close();return}
 const side=press.includes(5)-press.includes(4);
 if(side){if(map)magnify14(side>0);else selectTab(besides25($('tab'+activeTab),side),true)}
 if(press.includes(0)){choose21(map);return}
 if(roll)scroller21()?.scrollBy(0,roll*dt*1100);
 if(map&&(x||y)){
  const v=lens14,step=dt*420/v.k;if(document.activeElement!==canvas14)canvas14.focus({preventScroll:true});
  view14(v.x+x*step,v.z+y*step,Math.max(2,v.k))
 }
 const stick=map?'':direction21(x,y),way=held(12)?'up':held(13)?'down':held(14)?'left':held(15)?'right':stick;
 if(way!==nav21.way){nav21.way=way;nav21.next=now+430;if(way)move21(way)}
 else if(way&&now>=nav21.next){nav21.next=now+120;move21(way)}
}
// A stick held between two directions keeps the one it had, otherwise the focus would jump about.
function direction21(x,y){
 const part={up:-y,down:y,left:-x,right:x};if((part[nav21.way]||0)>.4)return nav21.way;
 const best=Object.keys(part).reduce((a,b)=>part[b]>part[a]?b:a);return part[best]>.55?best:''
}
const scrolls21=e=>{for(;e&&e!==dlg.parentElement;e=e.parentElement)if(e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(getComputedStyle(e).overflowY))return e;return null};
function scroller21(){
 const from=document.activeElement;
 return dlg.classList.contains('mapOpen')?scrolls21(document.querySelector('.mapList')):scrolls21(dlg.contains(from)&&from!==dlg?from:null)||scrolls21($('sheet'+activeTab))
}
const controls21=()=>[...dlg.querySelectorAll('button,select,summary,a[href],canvas[tabindex]')].filter(e=>!e.disabled&&e.tabIndex>=0&&e.getClientRects().length);
// Up and down go to the nearest row and there to the nearest control, left and right stay in the row.
// No row is ever skipped, so every control can be reached. Inside a scrolling panel its own rows come first.
function next21(from,way,list,place=e=>e.getBoundingClientRect()){
 const a=place(from),side=way==='left'||way==='right',sign=way==='down'||way==='right'?1:-1;
 const gap=(p,q,r,s)=>Math.max(0,p-s,r-q);
 const seen=list.filter(e=>e!==from).map(e=>{const b=place(e);return side?
  {e,ok:Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4&&sign*(b.left+b.right-a.left-a.right)>8,far:sign>0?b.left-a.right:a.left-b.right,off:0}:
  {e,ok:sign*(b.top+b.bottom-a.top-a.bottom)>8&&(sign>0?b.top-a.bottom:a.top-b.bottom)>-Math.min(a.height,b.height)/2,far:sign>0?b.top-a.bottom:a.top-b.bottom,off:gap(a.left,a.right,b.left,b.right)+Math.abs(a.left-b.left)*.01}}).filter(q=>q.ok);
 if(!seen.length)return null;
 const near=Math.min(...seen.map(q=>q.far));return seen.filter(q=>q.far<=near+14).reduce((p,q)=>q.off<p.off||q.off===p.off&&q.far<p.far?q:p).e
}
function move21(way){
 if(waiting18)listen18(waiting18);
 const all=controls21(),from=document.activeElement,i=tabs.indexOf(from),down=way==='down'?1:way==='up'?-1:0;
 if(i>=0&&!down){selectTab(besides25(from,way==='right'?1:-1),true);return}
 if(!dlg.contains(from)||from===dlg||!from.getClientRects().length){focus21(all[0]);return}
 const box=scrolls21(from),own=box?all.filter(e=>e!==box&&box.contains(e)):[];
 let to=box&&next21(from,way,own);
 if(!to){
  if(box&&down&&scroll21(box,down))return;
  // Another panel may be scrolled: there only what is in sight counts. If that is text alone, the panel
  // stands in for its nearest control, and the other way round when the focus itself is out of sight.
  const rest=all.filter(e=>!own.includes(e)),panel=scroller21(),inside=panel&&panel!==box?rest.filter(e=>panel.contains(e)&&e!==panel):[],q=panel?.getBoundingClientRect();
  const off=(e,q)=>{const r=e.getBoundingClientRect();return Math.max(0,q.top+8-r.bottom,r.top+8-q.bottom)},home=box?.getBoundingClientRect();
  const seen=inside.filter(e=>!off(e,q)),door=inside.length&&!seen.length?inside.reduce((a,b)=>off(b,q)<off(a,q)?b:a):null;
  to=next21(from,way,rest.filter(e=>!inside.includes(e)||seen.includes(e)||e===door),e=>e===door?q:e===from&&home&&off(e,home)?home:e.getBoundingClientRect())
 }else if(down){
  // Text between two far apart controls wants to be read: scroll half a page instead of jumping past it.
  const r=to.getBoundingClientRect(),q=box.getBoundingClientRect();
  if((down>0?r.top-q.bottom:q.top-r.bottom)>q.height*.3&&scroll21(box,down))return
 }
 if(to)focus21(to)
}
function scroll21(box,down){const was=box.scrollTop;box.scrollBy(0,down*box.clientHeight*.5);return Math.abs(box.scrollTop-was)>1}
function focus21(e){if(!e)return;e.focus({preventScroll:true,focusVisible:true});e.scrollIntoView({block:'nearest'})}
function choose21(map){
 const e=document.activeElement;
 if(!controls21().includes(e)){move21('down');return}
 if(e===canvas14){const pan=lens14.pan;point14({x:0,z:0});if(!pan&&!$('mark13').disabled)focus21($('mark13'));return}
 if(e.matches('select')){
  let n=e.selectedIndex;do n=(n+1)%e.options.length;while(e.options[n].disabled&&n!==e.selectedIndex);
  e.selectedIndex=n;for(const type of ['input','change'])e.dispatchEvent(new Event(type,{bubbles:true}));return
 }
 // The browser opens files and fullscreen only after a key, a click or a touch. A gamepad does not count.
 if(!navigator.userActivation?.isActive){
  const file=e===$('apLoad')&&pending===null;
  if(file||e===$('apFS')&&!document.fullscreenElement){label(file?'apStatus':'apPerf',(file?'Eine Datei':'Das Vollbild')+' öffnet der Browser nur per Taste, Maus oder Finger.');return}
 }
 e.click();
 if(map&&dlg.open&&e.dataset.place&&!$('mark13').disabled)focus21($('mark13'))
}
// One choice for the gamepad sticks and the two touch pads: walking right, looking left.
function swapSticks21(on){
 swapped21=on;hud.classList.toggle('swap22',on);$('apPad').setAttribute('aria-label','Laufen · '+(on?'rechter':'linker')+' Stick');$('apCam').setAttribute('aria-label','Umsehen · '+(on?'linker':'rechter')+' Stick');
 $('padsSwap21').setAttribute('aria-pressed',String(on));label('swapState21',on?'Ein':'Aus')
}
$('padsSwap21').onclick=()=>swapSticks21(!swapped21);
dlg.addEventListener('pointerdown',()=>dlg.classList.remove('pad21'),true);
