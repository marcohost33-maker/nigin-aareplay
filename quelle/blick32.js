// One intentional deflection, one turn. The pad must pass through neutral
// between two turns. Pointer input is committed only on a clean release.
let stepLook32=0,armedLook32=false;
const lookKeys32={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
// The paused practice and the live camera use one filtered stick threshold.
function gain33(x,y){return .32+.68*Math.hypot(x,y)}
function stepAim33(x,y,invert){
 if(!stepLook32||Math.hypot(x,y)<.32)return null;
 return Math.abs(x)>=Math.abs(y)?[Math.sign(x)*stepLook32,0]:
  [0,Math.sign(y)*(invert?-1:1)*stepLook32/2]
}
// The sandbox has no live camera. A live preview includes the pitch stops.
function step34(x,y,invert,angle){
 const a=stepAim33(x,y,invert);
 if(!a||a[0]||angle===null)return a;
 return [0,clamp(angle+a[1],.04,.95)-angle]
}
function preview33(el,x,y){
 if(!stepLook32||(el.id!=='apCam'&&el.id!=='right17'))return;
 const factor=gain33(x,y),a=step34(x*factor,y*factor,invertY,el.id==='apCam'?pitch:null);
 const text=a&&!a[0]&&Math.abs(a[1])<1e-9?'Grenze':a?(a[0]?(a[0]>0?'→':'←'):(a[1]>0?'↓':'↑'))+' '+
  (Math.abs(a[0]||a[1])*180/pi).toFixed(1).replace(/\.0$/,'').replace('.',',')+'°':'Stopp';
 if(el.dataset.blick!==text)el.dataset.blick=text
}
function nudge32(x,y,stick=true){
 if(!stepLook32||dlg.open||lost||check20)return;
 const a=step34(x,y,stick&&invertY,pitch);
 if(!a)return;
 if(a[0])yaw=wrap(yaw+a[0]);else pitch=clamp(pitch+a[1],.04,.95)
}
function padLook32({rx,ry}){
 const strength=Math.hypot(rx,ry);
 if(!padReady){armedLook32=false;return}
 if(strength<=.2)armedLook32=true;
 if(strength>=.55&&armedLook32){armedLook32=false;nudge32(rx,ry)}
}
$('blick32').onchange=e=>{
 const v=Number(e.target.value);
 stepLook32=[15,30,45].includes(v)?v*pi/180:0;
 armedLook32=false;
 $('camSpeed').disabled=!!stepLook32;
 $('hilfe32').textContent=stepLook32?
 'Blicktaste kurz drücken oder den Kamera-Stick am Gamepad auslenken und zurückführen. Auf dem Bildschirm den äusseren Ring antippen. Zur Mitte ziehen bricht ab. Die Blickhöhe ändert sich um höchstens '+String(v/2).replace('.',',')+'°. Im Spiel zeigt die Vorschau den noch möglichen Winkel.':
 'Halte eine Blicktaste oder lenke den Kamera-Stick aus. Mit Schritten genügt ein kurzes Antippen.'
};
