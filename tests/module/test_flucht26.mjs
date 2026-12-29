// R26. Uses the original JS fragments. No WebGL or wall clock is needed for these boundaries.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {flucht} from '../messen.mjs';
const read=name=>readFileSync(new URL('../../quelle/'+name,import.meta.url),'utf8');
const piece=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return s.slice(i,j)};
const dogs=read('hunde23.js'),animals=read('tiere23.js'),points=read('talente25.js');
function noise(s){
 const fill=piece(s,'let hiss23=','function woof23');
 const test=new Function('dice23',fill+';return noiseOf23')(()=>assert.fail('audio changed gameplay RNG'));
 let buffer;
 for(const sampleRate of [44100,48000,96000]){
  const sound={sampleRate,createBuffer(_,n,rate){const a=new Float32Array(n);return {getChannelData:()=>a,sampleRate:rate}}};
  const first=test(sound);assert.equal(test(sound),first);const data=first.getChannelData(0);
  assert.ok(data.every(x=>x>=-1&&x<=1));assert.ok(new Set(data.slice(0,100)).size>90);
  if(buffer)assert.deepEqual(data.slice(0,buffer.length),buffer);
  buffer=data;
 }
}
function ranges(s){
 const body=piece(s,'function dogStep23',' d.time+=dt;')+'}';
 const award=piece(points,'function shaken25','\n}')+'\n}';
 const go=new Function('dogMode23','hero','d',`
 let flights25=0,mercy25=2;
 const result27=d=>d.hot=false;
 ${piece(s,'function settle27','function dogs23tick')}
 const tip=()=>{},breeds23=[{name:'Bäri'}],set23=(d,state)=>d.state=state,free23=(x,z)=>({x,z}),floorAt=()=>0;
 ${award}
 ${body}
 for(let k=0;k<4;k++){dogStep23(d,1/60);settle27(d)}return [flights25,mercy25]`);
 for(const mode of ['wach','sanft','scharf','keine'])for(const hot of [true,false])
 for(const q of [124.99,125,125.01,151])for(const state of ['jagt','sucht','heim','streift']){
   const d={x:0,z:0,hx:0,hz:0,breed:0,state,hot};
   const credit=hot&&mode!=='keine'&&(q>125||state==='heim'||state==='streift');
   assert.deepEqual(go(mode,{x:q,z:0},d),credit?[1,1]:[0,2],[mode,hot,q,state].join('/'));
 }
}
function timers(s){
 const warning=piece(s,'const headStart29','function preview29')+piece(s,'function set23','const dogOk23');
 const check=piece(s,'if(t<d.warn26)',' trot23(');
 const sim=new Function('extra26','mode25','me25','face23to','hero',warning+
  'return d=>{set23(d,"jagt");let dt=1/60,t=0;for(let i=0;i<180;i++,t+=dt){const waiting=()=>{'+check+'return false};if(waiting()===false)return i}}');
 for(const react of [4,5,7,10])for(const scale of [1,.6])for(const extra of [0,.5,1]){
  const warn=.45+react*.1;
  const ticks=sim(extra,()=>({warn:scale}),()=>({warn}),()=>{},{})({hold:1});
  assert.ok(Math.abs(ticks-60*(warn*scale+extra))<=1.001,String(ticks));
 }
}
function limits(fn){
 // Controlled state traces through the very same scoring path as the game measurement.
 const d={hx:0,hz:0};let i=0;
 const qa={hides:[],tops:[],climbs:[],dogs:[d],keys:new Set(),dogMode(){},valid:()=>true,visible13:()=>true,
  floor:()=>0,here(){i=0},hero:()=>({x:0,z:0}),run(){i++;d.state=i===1?'jagt':i>=6?end:'jagt'}};
 const simulate=new Function('qa','probe','return '+fn.toString())(qa,()=>({isCat:false}));
 let end;
 for(end of ['jagt','sucht','heim','froh']){
  const r=simulate({art:'gerade',zahl:1,zoegern:2000});
  assert.deepEqual([r.sicher,r.erwischt,r.offen],[+(end==='heim'),+(end==='froh'),+['jagt','sucht'].includes(end)]);
 }
 for(const delta of [0,1,2])for(const leaves of [true,false]){
  let score=0;
  qa.talente={set(){score=0},count:()=>score};
  qa.run=()=>{i++;d.state=i<6?'jagt':'streift';d.hot=i<6;d.far=leaves&&i>=6;if(i===6)score+=delta};
  const r=simulate({art:'gerade',zahl:1,zoegern:2000});
  assert.deepEqual([r.sicher,r.offen,r.davonDistanz],[0,1,+(delta===1&&leaves)]);
 }
}
for(const [test,s,before,after] of [
 [noise,animals,'seed/2147483648','dice23()'],[ranges,dogs,"(d.far||d.state==='heim'","!d.far&&(d.state==='heim'"],
 [ranges,dogs,'q>125','q>=125'],[ranges,dogs,"dogMode23!=='keine'&&",''],
 [timers,dogs,'+extra26','+0'],[timers,dogs,'*mode25().warn','*1'],
 [limits,flucht,'qa.talente?.count()===vor+1','true'],[limits,flucht,'verfolgt && d.far','verfolgt'],
 [limits,flucht,"ende || 'offen'","ende || 'sicher'"]
]){
 test(s);
 const changed=s.toString().replace(before,after);assert.notEqual(changed,s.toString());
 assert.throws(()=>test(typeof s==='function'?new Function('return '+changed)():changed),{code:'ERR_ASSERTION'});
 console.log('Erkannt:',before,'→',after);
}
