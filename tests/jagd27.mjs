// This function is passed to page.evaluate. No external state except the game.
export function run({cases,katze,extra,grenze=1320}){
 qa.dogMode('wach');
 const input=document.getElementById('vorlauf26');input.value=String(extra);input.dispatchEvent(new Event('change'));
 const frei=(q,a,weit)=>{let m=0;while(m<weit&&qa.valid(q.x+m*Math.sin(a),q.z-m*Math.cos(a),.2))m+=.5;return m};
 return cases.map(c=>{
  const d=qa.trial27({...c,katze}),T=qa.talente,h=T.hearts[+katze];
  if(T.held()||T.count()||d.ende27||qa.keys.size||probe().clock||probe().isCat!==katze)throw Error('Restzustand');
  let jagd=null,kurs=null,t=0;
  for(;t<grenze&&!d.ende27;t++){
   const q=qa.hero();
   if(jagd!==null&&t>=jagd+60){
    kurs??=Math.atan2(q.x-d.x,d.z-q.z);
    if(frei(q,kurs,5)<5)kurs+=[.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2.2,-2.2,3.1].find(a=>frei(q,kurs+a,7)>=7)||0;
    qa.keys.add('w');qa.keys.add('shift');qa.aim(kurs)
   }
   qa.run(1);
   if(jagd===null&&d.state==='jagt'){
    jagd=t+1;
    if(Math.abs(d.warn26-T.me().warn-extra)>1e-8)throw Error('Vorsprung')
   }
  }
  const e=d.ende27,art=e?.art??(jagd===null?'ungesehen':'offen');
  if(e&&(e.hund!==c.hund||e.tier!==+katze||jagd===null||Math.abs(e.zeit-t/60)>1e-7))throw Error('Zuordnung');
  if(T.count()!==+['heim','distanz'].includes(art)||h-T.hearts[+katze]!==+(art==='fang'))throw Error('Bilanz');
  return {...c,katze,extra,jagd,t,art}
 })
}
