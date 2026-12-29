// Walking without holding anything down. One press keeps the present direction, relative to the view,
// so a single stick, the arrow keys or the mouse steer. Any own step takes over again.
let walk22=null,latch22=false,sprint22=false,drive22={x:0,z:0,run:false,pace:0},stuck22=0;
function stopWalk22(note=''){if(walk22&&note)tip(note);walk22=null;stuck22=0}
function startWalk22(d,armed){
 stopGuide();hero.rest=false;stuck22=0;
 walk22={...d,armed};tip(hud.classList.contains('touch')?'Läuft weiter · Steuerfeld antippen hält an':'Läuft weiter · der Blick lenkt · '+hint18('b')+' hält an',2.4)
}
function toggleWalk22(fromPad=false){
 if(walk22){stopWalk22('Angehalten.');return}
 if(climb||hero.perch||hero.trunk){tip('Zum Laufen zuerst auf den Boden.');return}
 const own=Math.hypot(drive22.x,drive22.z)>.3;
 startWalk22(own?drive22:{x:0,z:1,run:false,pace:JOG23},!own);walk22.fromPad=fromPad
}
// The player's own input goes in, what the animal does comes out. A direction still held when walking on
// was chosen has to be let go once before the next one counts as taking over.
// `stick` is the deflection of the touch field: its pace grows steadily, keys and gamepad know jog and sprint.
function drive22of(x,z,run,stick,dt){
 const len=Math.hypot(x,z),own=len>.05,pace=run?top25()*Math.min(1,len):stick>.05?pace23(Math.min(1,stick)):JOG23*Math.min(1,len);
 drive22={x,z,run:pace>JOG23+1,pace};
 if(walk22&&(climb||hero.perch||hero.trunk||following))stopWalk22();
 if(!walk22)return drive22;
 if(own){if(walk22.armed)stopWalk22();return drive22}
 walk22.armed=true;
 // Creeping along a wall at a crawl counts as standing still.
 stuck22=hero.speed<.15*walk22.pace&&!hero.air?stuck22+dt:Math.max(0,stuck22-2*dt);
 if(stuck22>.6){stopWalk22('Hier geht es nicht weiter.');return drive22}
 return {x:walk22.x,z:walk22.z,run:run||walk22.run,pace:run?top25():walk22.pace}
}
function setLatch22(on){
 latch22=on;if(!on){sprint22=false;stopWalk22()}
 $('latch22').setAttribute('aria-pressed',String(on));label('latchState22',on?'Ein':'Aus')
}
$('latch22').onclick=()=>setLatch22(!latch22);
