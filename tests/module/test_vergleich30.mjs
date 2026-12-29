import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=f=>readFileSync(new URL('../../quelle/'+f,import.meta.url),'utf8');
const src=read('vergleich30.js').split('let reference30')[0];
const quantile=read('display.js').match(/function percentile[^\n]+/)[0];
const modes=['light','full','cpu'],views=['Kiesweg','Atelierhaus','Weitblick'];
const setup=s=>new Function('modes20','views20',quantile+'\n'+s+'\nreturn [capture30,compare30]')(modes.map(x=>[x]),views.map(x=>[x]));
const [capture,compare]=setup(src),profile={animal:'cat',light:0,wind:.44,motion:true,quality:1,width:375,height:667,scale:1};
const make=()=>modes.flatMap(mode=>views.map(view=>({mode,view,used:mode,size:'375 × 667',work:[10,1,5,50]})));
function verify([take,diff]){
 const a=make(),b=take(a,profile),c=make();
 a[0].work[2]=-1;assert.equal(b.rows[0].work[2],5);
 for(const q of c)q.work=[10,5,20,20];
 c[0].work=Array.from({length:20},(_,i)=>20-i);
 const d=take(c.reverse(),profile);
 assert.equal(b.rows[0].median,5);assert.equal(d.rows[0].p95,19);
 assert.equal(diff(b,d).rows[0].deltaPct,100);assert.equal(diff(d,b).rows[0].deltaPct,-50);
 assert.ok(diff(b,d).rows.every(q=>q.short));
 assert.equal(diff(d,d).rows[0].short,false);
 assert.equal(take(c,profile,true),null);assert.equal(take(make().slice(6),profile).rows.length,3)
}
test('Rang, Richtung, Kopie und Grenzen',()=>verify([capture,compare]));
test('Abbruch, falsche Modi, Reihe oder Messzeit',()=>{
 for(const value of [[],null,make().slice(0,3),make().slice(0,8)])assert.equal(capture(value,profile),null);
 for(const change of [{mode:'cpu'},{used:'full'},{view:views[1]},{work:[1,2]},{work:[5,Infinity,3]},{work:[2,NaN,1]},{work:[3,0,4]},{work:null},{size:'0 × 5'}]){
  const rows=make();Object.assign(rows[0],change);assert.equal(capture(rows,profile),null)
 }
});
test('Kein Profilwechsel ohne Warnung',()=>{
 const a=capture(make(),profile);
 for(const k in profile)assert.equal(compare(a,capture(make(),{...profile,[k]:null})).rows.length,0);
 const b=capture(make(),profile);b.rows[8].size='376 × 667';
 assert.equal(compare(a,b).rows.length,0);assert.equal(compare(a,capture(make().slice(6),profile)).rows.length,0)
});
test('Kontrollierte Fehler im Vergleich',()=>{
 for(const [x,y] of [['y.median-x.median','x.median-y.median'],['work=q.work.slice()','work=q.work'],['work.length)<20','work.length)<=20'],['a,.95','a,.99'],['broken||','false||']]){
  const s=src.replace(x,y);assert.notEqual(s,src);assert.throws(()=>verify(setup(s)),{code:'ERR_ASSERTION'});console.log('Erkannt',x)
 }
});
test('R31 prüft gewählten Modus und tatsächliche Tiergrösse',()=>{
 for(const scope of modes){
  const p={...profile,scope,body:1.63},src=make().filter(r=>r.mode===scope);
  const a=capture(src,p);
  assert.equal(a.rows.length,3);
  assert.equal(capture(make(),p),null);
  assert.equal(capture(src,{...p,scope:'all'}),null);
  assert.equal(compare(a,capture(src,{...p,body:1.7})).reason,'Tiergrösse');
  assert.equal(compare(a,capture(make(),{...p,scope:'all'})).reason,'Prüfumfang')
 }
});
