// Picks the resolution, and as a last resort the CPU view, from the measured frame intervals.
// Every change is an experiment: it stays only if the picture really comes faster. A phone in power
// saving mode runs at 30 frames whatever the resolution, so there the sharp picture comes back.
function pacer22(){
 let list=[],sum=0,settle=0,streak=0,last=0,trial=null,ref=0,hold=0,rest=40,calm=0,need=4,slow=0,glWait=0,glRest=13,cpuHold=0,since=99;
 const clear=()=>{list=[];sum=0;streak=0};
 function go(next,kind,from){trial=kind?{kind,...from}:null;clear();settle=3;calm=slow=0;last=next.q??last;return next}
 // Mean without the longest tenth: one hiccup must not decide, and unlike the median it sees a mix of 17 and 33 ms.
 // The share of late frames catches the uneven rest: one frame in five at 33 ms still averages well.
 function close(){
  const a=list.sort((x,y)=>x-y),n=a.length-Math.ceil(a.length*.1),mid=a[a.length>>1];
  const r={avg:a.slice(0,n).reduce((s,v)=>s+v,0)/n,late:a.filter(v=>v>Math.max(25,mid*1.7)).length/a.length};clear();return r
 }
 // now: q, top and floor of the resolution, soft while the CPU draws, res and cpu say what may be changed.
 function add(ms,now){
  if(!Number.isFinite(ms)||ms<=0)return null;
  ms=Math.min(ms,1000);
  if(last&&Math.abs(now.q-last)>1e-6){trial=null;ref=hold=calm=slow=0;clear();settle=3}
  last=now.q;
  if(settle>0){settle--;return null}
  streak=ms>(trial?.kind==='gl'?110:180)?streak+1:0;list.push(ms);sum+=ms;
  if(streak>=3&&!now.soft&&now.cpu){
   if(trial?.kind==='gl'){glWait=glRest*=8;return go({soft:true})}
   if(!cpuHold)return go({soft:true},'cpu',{avg:list.slice(-3).reduce((s,v)=>s+v,0)/3})
  }
  if(!(sum>=1500&&list.length>=12||sum>=3000&&list.length>=6))return null;
  const {avg,late}=close(),t=trial;
  if(t){
   trial=null;
   if(t.kind==='down'){
    if(avg<=t.avg*.88||t.late>.12&&late<=t.late*.5&&avg<=t.avg){ref=0;return null}
    if(!t.deep&&now.q>now.floor)return go({q:now.floor},'down',{...t,deep:true});
    ref=t.avg;hold=rest;rest=Math.min(640,rest*4);return go({q:Math.min(now.top,t.q)})
   }
   if(t.kind==='up'){
    if(avg<=Math.max(20,ref*1.06)&&late<=.12){since=0;return null}
    need=Math.min(64,need*2);return go({q:t.q})
   }
   if(t.kind==='cpu'){
    if(avg<=t.avg*.7){ref=0;glWait=glRest;return null}
    cpuHold=160;return go({soft:false})
   }
   if(avg<=Math.max(28,t.avg*1.1)){ref=0;return null}
   glWait=glRest*=8;return go({soft:true})
  }
  if(hold&&!--hold)ref=0;
  if(cpuHold)cpuHold--;
  since++;
  if(now.soft&&now.cpu&&glWait&&!--glWait)return go({soft:false},'gl',{avg});
  const uneven=late>.12&&!hold&&now.res&&now.q>now.floor;
  if(uneven||avg>Math.max(23,ref*1.15)){
   calm=0;if(++slow<2&&avg<45)return null;
   if(now.res&&now.q>now.floor){
    const q=now.q*(avg>23?.72:.9);
    // A step up that did not last half a minute was one too many: wait longer before the next.
    if(since<20)need=Math.min(64,need*2);
    return go({q:q<now.floor+.04?now.floor:+q.toFixed(3)},'down',{q:now.q,avg,late})
   }
   if(now.cpu&&!now.soft&&!cpuHold&&avg>110)return go({soft:true},'cpu',{avg});
   ref=avg;return null
  }
  slow=0;
  if(!now.res||now.q>=now.top||late>.08||avg>Math.max(18.5,ref*1.03)){calm=Math.max(0,calm-1);return null}
  return ++calm<need?null:go({q:Math.min(now.top,+(now.q*1.1).toFixed(3))},'up',{q:now.q,avg})
 }
 return {add,get trying(){return trial?.kind??''}}
}
let pace22=pacer22(),told22=false;
// Automatic resolution starts at the best this screen shows well and never goes below about one pixel per CSS pixel.
const small22=()=>matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<=600,top22=()=>small22()?1.05:1.25;
const floor22=()=>clamp(.95/Math.min(2,devicePixelRatio||1,Math.sqrt(2.4e6/Math.max(1,innerWidth*innerHeight))),.5,.72);
