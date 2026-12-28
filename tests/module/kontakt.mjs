// Right-handed metres, Y up. No state owned by the renderer.
// Extracted principles of Aareplay R15. Refit dimensions for a different skeleton.
export function midStanceTarget(vx,vz,heading,turn,dt,side,home,scale=1.63){
 if(![vx,vz,heading,turn,dt,side,home,scale].every(Number.isFinite)||dt<0||scale<=0)throw RangeError('units');
 const clamp=(v,n)=>Math.min(n,Math.max(-n,v));
 const yaw=clamp(dt*turn,.61),a=Math.cos(yaw),b=Math.sin(yaw);
 const c=Math.cos(heading),s=Math.sin(heading);
 const x=(vx*c+vz*s)*dt/scale+side*a-home*b;
 const z=(vz*c-vx*s)*dt/scale+side*b+home*a;
 return [side+clamp(x-side,.158),home+clamp(z-home,.28)]
}
export function bendStep(previous,turnRate,seconds){
 if(![previous,turnRate,seconds].every(Number.isFinite)||seconds<0||previous<0||previous>1)throw RangeError('step');
 return Math.max(previous-7.5*seconds,Math.max(0,Math.min(1,(Math.abs(turnRate)-3.9)/4.5)))
}
export function swingHeight(bend,phase,motion=1){
 if(![bend,phase,motion].every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw RangeError('phase');
 return (.095-.044*bend)*motion*Math.sin(Math.PI*phase)
}
// Animation rate at 60 Hz. The user's physical movement is independent of this visual yaw.
export function turnStep(previousCut,delta,speed){
 if(![previousCut,delta,speed].every(Number.isFinite)||previousCut<0||previousCut>1||speed<0)throw RangeError('motion');
 if(speed<.05)return {cut:0,turn:0,rate:0,cycle:0};
 const max=Math.min(9,Math.max(6,14.7-speed))/60;
 const turn=Math.min(max,Math.max(-max,delta));
 const cut=Math.max(previousCut-.125,Math.min(1,Math.abs(turn)/.14));
 const factor=1+.30*cut;
 return {cut,turn,rate:Math.min(4.9,speed/1.12)*factor,cycle:Math.min(1.56,Math.max(1.12,speed/4.9))/factor}
}
