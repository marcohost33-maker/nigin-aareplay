// Test production code in isolation. An escape belongs to a resolved pursuit,
// not to whichever dog happened to be processed when the shared counter changed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const part=(f,a,b)=>{
 const s=readFileSync(new URL('../../quelle/'+f+'.js',import.meta.url),'utf8');
 const i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return s.slice(i,j)
};
const code=[
 part('talente25','const empty27','function showRuns27'),
 part('talente25','function shaken25','// The menu page'),
 part('hunde23','function settle27','function dogs23tick'),
 part('hunde23','function caught23','function dogStep23')
].join('\n');
function check(source){
 const make=new Function('isCat','skill','dogs23',`
 let flights25=0,mercy25=0,clock=10,shove25=0,nine25=0,hook25=null,held23s=0;
 const dogMode23='wach',hero={speed:11,x:0,z:0,h:0},hearts25=[1,1],heal25=[0,0],hearts23=[],bag23=[];
 const breeds23=[{name:'A'},{name:'B'}],mode25=()=>({calm:10}),me25=()=>({hold:1,hearts:3});
 const tip=()=>{},buzz23=tip,bark23=tip,puff24=tip,whoosh25=tip,stopWalk22=tip,wrap=x=>x;
 const has25=id=>id===skill,set23=(d,state)=>{d.state=state},dice23=()=>.5;
 ${source}
 return {runs27,caught23,settle27,hearts25,points:()=>flights25}
 `);
 for(const cat of [false,true]){
  const i=+cat;
  for(const state of ['heim','streift','jagt','sucht','bellt'])for(const far of [true,false]){
   const d={breed:1,x:2,z:2,hot:true,state,far},m=make(cat,'',[d]);
   m.settle27(d);const e=d.ende27;m.settle27(d);
   const ok=far||state==='heim'||state==='streift';
   assert.equal(m.points(),+ok);assert.equal(e,d.ende27);
   if(ok){
    assert.deepEqual(e,{art:far?'distanz':'heim',hund:1,tier:i,zeit:10});
    assert.ok(Object.isFrozen(e));assert.equal(m.runs27[i].last,e);
    assert.equal(m.runs27[i][e.art],1);assert.equal(m.runs27[1-i].last,null)
   }
  }
  for(const state of ['sucht','bellt','heim','jagt'])for(const otherFirst of [false,true]){
   const d={breed:0,x:1,z:1,state:'jagt',hot:true},e={breed:1,state,hot:true};
   const dogs=otherFirst?[e,d]:[d,e],m=make(cat,cat?'neun':'rempler',dogs);
   m.caught23(d);
   if(cat){
    assert.equal(m.hearts25[1],1);assert.equal(m.runs27[1].fang,1);assert.equal(d.ende27.art,'fang');
    assert.equal(e.hot,false);assert.equal(d.hot,false);dogs.forEach(m.settle27);assert.equal(m.points(),0)
   }else{
    assert.ok(d.slip);assert.equal(m.runs27[0].fang,0);assert.equal(d.hot,true);assert.equal(e.hot,true)
   }
  }
 }
}
check(code);
for(const [a,b] of [
 ['d.far?','false?'],['Object.freeze','Object'],['e.hot||',''],['i=+isCat,r','i=0,r'],
 ['shove25=clock+15','result27(d,"fang");shove25=clock+15'],['r[art]++','r[art]+=2']
]){
 const wrong=code.replace(a,b);assert.notEqual(wrong,code);
 assert.throws(()=>check(wrong),{code:'ERR_ASSERTION'});console.log('Erkannt:',a,'→',b)
}
