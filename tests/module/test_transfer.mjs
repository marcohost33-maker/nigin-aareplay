import assert from 'node:assert/strict';
import {turnStep} from './kontakt.mjs';
import {next,initial} from './mode.mjs';
import {makeConnector} from './navigation.mjs';
import {brief15Text} from './brief.mjs';
import {createPlanner} from './aare-path.mjs';
import './test_kontakt.mjs';
const grid=new Uint8Array(25);grid[11]=1;grid[12]=17;grid[13]=16;
const route=createPlanner(5,grid);
assert.deepEqual(route(11,13),[11,12,13]);assert.deepEqual(route(11,6),[]);
grid[13]=0;assert.throws(()=>createPlanner(5,grid),/asymmetric/);
assert.deepEqual(route(13,11),[13,12,11]);
const corridor={anchor:p=>p.x>=2?7:-1,logAt:()=>false,visible:()=>true,valid:(x,z)=>x>=0&&x<3&&Math.abs(z)<.1};
const connect=makeConnector(corridor);
assert.equal(connect({x:0,z:0}).id,7);
assert.equal(connect({x:0,z:0}).via.length,8);
assert.equal(makeConnector({...corridor,visible:()=>false})({x:0,z:0}),null);
assert.equal(connect({x:-1,z:0}),null);
assert.throws(()=>connect({x:NaN,z:0}),RangeError);
for(const base of [initial,next(initial,{kind:'quest'}),next(initial,{kind:'goal',id:1})]){
 const task=next(base,{kind:'side',id:0});
 assert.equal(next(task,{kind:'arrive',id:1}),task);
 for(const kind of ['cancelSide','finishSide'])assert.deepEqual(next(task,{kind}),base)
}
assert.throws(()=>next(initial,{kind:'side',id:-1}));
for(let i=0;i<720;i++){
 const speed=.1+7.5*i/719,x=turnStep(.8,Math.sin(i),speed);
 assert(Math.abs(x.rate*x.cycle-speed)<1e-10);
 assert(Math.abs(x.turn)<=.15&&x.cut<=1&&x.cut>=0)
}
const all={frames:10,ms:215,medianMs:20,p95Ms:35,maxMs:35,over250:0};
const safe=brief15Text({all,complete:true});
assert.equal(safe.trim().split('\n').length,9);
assert.equal(safe,brief15Text({complete:true,all:{...all,location:'private'},actor:'test',path:[1,2],device:'local',name:'private'}));
for(const x of [{frames:0},{over250:11},{p95Ms:-3},{medianMs:true},{ms:Infinity},{maxMs:1}])assert.throws(()=>brief15Text({all:{...all,...x},complete:true}));
console.log('Transfer OK');
import {reverseTouchdown as land} from './plant16.mjs';
const pose={vx:1,vz:4,heading:0,delta:.08,base:.16,home:.3,dt:.045};
assert.equal(land({...pose,vz:-1}),null);
assert.equal(land({...pose,delta:.005}),null);
assert.throws(()=>land({...pose,dt:-1}));
assert.throws(()=>land({...pose,vx:Infinity}));
for(let i=0;i<720;i++){
 const a=i*Math.PI/360,vx=Math.sin(a)*7.6,vz=Math.cos(a)*7.6;
 const p=land({...pose,vx,vz});
 if(vz<=0){assert.equal(p,null);continue}
 assert(Math.abs(p[0]-.16)<.158001&&Math.abs(p[1]-.30)<.280001);
 const q=land({...pose,vx:-vx,vz,base:-.16,delta:-.08});
 assert(Math.abs(p[0]+q[0])<1e-10&&Math.abs(p[1]-q[1])<1e-10)
}
console.log('Reversal and reflection OK')
