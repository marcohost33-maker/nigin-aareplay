// Walking without holding anything down. One press keeps the present direction, relative to the view,
// so a single stick, the arrow keys or the mouse steer. Any own step takes over again.
let walk22=null,latch22=false,sprint22=false,drive22={x:0,z:0,run:false},stuck22=0;
function stopWalk22(note=''){if(walk22&&note)tip(note);walk22=null;stuck22=0}
function startWalk22(d,armed){
 stopGuide();hero.rest=false;stuck22=0;
 walk22={...d,armed};tip(hud.classList.contains('touch')?'Läuft weiter · Steuerfeld antippen hält an':'Läuft weiter · der Blick lenkt · '+hint18('b')+' hält an',2.4)
}
function toggleWalk22(){
 if(walk22){stopWalk22('Angehalten.');return}
 if(climb||hero.perch){tip('Zum Laufen zuerst auf den Boden.');return}
 const own=Math.hypot(drive22.x,drive22.z)>.3;
 startWalk22(own?drive22:{x:0,z:1,run:false},!own)
}
// The player's own input goes in, what the animal does comes out. A direction still held when walking on
// was chosen has to be let go once before the next one counts as taking over.
function drive22of(x,z,run,dt){
 const own=Math.hypot(x,z)>.05;drive22={x,z,run};
 if(walk22&&(climb||hero.perch||following))stopWalk22();
 if(!walk22)return drive22;
 if(own){if(walk22.armed)stopWalk22();return drive22}
 walk22.armed=true;
 stuck22=hero.speed<.02&&!hero.air?stuck22+dt:0;
 if(stuck22>.6){stopWalk22('Hier geht es nicht weiter.');return drive22}
 return {x:walk22.x,z:walk22.z,run:run||walk22.run}
}
function setLatch22(on){
 latch22=on;if(!on){sprint22=false;stopWalk22()}
 $('latch22').setAttribute('aria-pressed',String(on));label('latchState22',on?'Ein':'Aus')
}
$('latch22').onclick=()=>setLatch22(!latch22);
