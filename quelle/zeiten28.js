// Full run distribution, independent of the bounded frame trace. Bins are (previous, upper].
const bounds28=[1000/60,20,1000/30,50,100,250];
function freshTimes28(){return {bins:Array(bounds28.length+1).fill(0),peakMs:null,streak:0,maxStreak50:0}}
let long28=freshTimes28();
function record28(ms){
 let i=0;while(i<bounds28.length&&ms>bounds28[i])i++;
 long28.bins[i]++;
 if(ms>long28.peakMs)long28.peakMs=ms;
 long28.streak=ms>50?long28.streak+1:0;
 long28.maxStreak50=Math.max(long28.maxStreak50,long28.streak)
}
function summary28(){
 const {bins:b,peakMs,maxStreak50}=long28;
 return {schema:'aareplay.intervals.v1',upperMs:[...bounds28,null],bins:[...b],peakMs,maxStreak50,
  over20:b[2]+b[3]+b[4]+b[5]+b[6],over50:b[4]+b[5]+b[6],over100:b[5]+b[6],over250:b[6]}
}
function showRun28(d){
 const box=$('lauf28'),r=d.session28;box.hidden=!d.frames;
 if(box.hidden){label('laufText28','');label('laufPeak28','');$('laufBars28').replaceChildren();return}
 const fmt=n=>n.toLocaleString('de-CH'),ms=n=>n.toFixed(1).replace('.',','),pct=(n,k)=>ms(100*n/k)+' %';
 label('laufText28',fmt(r.over50)+' von '+fmt(d.frames)+' Abständen über 50 ms.');
 label('laufPeak28','Längster Abstand '+ms(r.peakMs)+' ms. Längste Serie über 50 ms am Stück · '+fmt(r.maxStreak50)+'.');
 const bars=$('laufBars28');bars.replaceChildren();
 for(const [name,n,count] of [['Gesamt',r.over50,d.frames],['Letzte '+fmt(d.windowSize),d.over50Window,d.windowSize]]){
  const item=document.createElement('div'),val=document.createElement('b'),track=document.createElement('i');
  val.textContent=pct(n,count);track.setAttribute('aria-hidden','true');track.style.setProperty('--share',100*n/count+'%');
  item.append(name,val,track);bars.append(item)
 }
}
