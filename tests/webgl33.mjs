// Replay the actual compact skin VBO and uniforms in a separate WebGL 2
// transform-feedback pass. No hooks or extra readbacks in the shipping game.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {FILE,vorbereiten,starten,BROWSER} from './messen.mjs';
const hash=createHash('sha256').update(readFileSync(new URL(FILE))).digest('hex');
const b=await starten(createRequire(import.meta.url)('playwright')),errors=[];
try{
 const page=await b.newPage({viewport:{width:375,height:320}});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())});
 await page.addInitScript(vorbereiten);
 await page.addInitScript(()=>{
  const cap=window.capture33={vertices:new WeakMap(),programs:new WeakMap(),draws:0};
  const proto=WebGLRenderingContext.prototype;
  const upload=proto.bufferData,attach=proto.attachShader,draw=proto.drawElements;
  proto.bufferData=function(t,v,...rest){
   if(t===this.ARRAY_BUFFER&&v instanceof Float32Array&&v.length%17===0&&v.length>1000)
    cap.vertices.set(this.getParameter(this.ARRAY_BUFFER_BINDING),v.slice());
   return upload.call(this,t,v,...rest)
  };
  proto.attachShader=function(p,s){
   const code=this.getShaderSource(s);
   if(code?.includes('uniform vec4 bones9[66]'))cap.programs.set(p,code);
   return attach.call(this,p,s)
  };
  proto.drawElements=function(...args){
   const p=this.getParameter(this.CURRENT_PROGRAM),src=cap.programs.get(p);
   if(src){
    cap.src=src;cap.draws++;
    const loc=this.getAttribLocation(p,'p9');
    cap.input=cap.vertices.get(this.getVertexAttrib(loc,this.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING));
    cap.uniforms=Object.fromEntries(['spin9','origin9','bones9[0]'].map(n=>[n,this.getUniform(p,this.getUniformLocation(p,n))]));
    cap.bones=Float32Array.from(Array.from({length:66},(_,i)=>Array.from(this.getUniform(p,this.getUniformLocation(p,'bones9['+i+']')))).flat())
   }
   return draw.apply(this,args)
  };
 });
 await page.goto(FILE,{timeout:process.env.AARE_LANGSAM==='1'?120000:30000});
 const report=await page.evaluate(short=>{
  const cap=capture33,el=document.getElementById('apRenderer');
  el.value='light';el.dispatchEvent(new Event('change'));qa.dogMode('keine');
  if(!probe().isCat)qa.act('x');
  qa.here(-70,185);qa.aim(0);frame();frame();
  if(!cap.src||!cap.input||!cap.draws)throw Error('Kein Skin-Draw '+JSON.stringify([!!cap.src,!!cap.input,cap.draws,qa.skinStats,probe().renderer]));
  const gl=document.createElement('canvas').getContext('webgl2');
  if(!gl)throw Error('WebGL2 fehlt');
  function shader(t,src){
   const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s
  }
  const p=gl.createProgram();
  const code='#version 300 es\n'+cap.src.replace(/\battribute\b/g,'in').replace(/\bvarying\b/g,'out');
  gl.attachShader(p,shader(gl.VERTEX_SHADER,code));
  gl.attachShader(p,shader(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;out vec4 result;void main(){result=vec4(1.);}'));
  gl.transformFeedbackVaryings(p,['vWorld','vSurfN'],gl.INTERLEAVED_ATTRIBS);gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,cap.input,gl.STATIC_DRAW);
  for(const [name,n,off] of [['p9',3,0],['n9',3,12],['j9',4,36],['w9',4,52]]){
   const a=gl.getAttribLocation(p,name);if(a<0)throw Error(name);
   gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,68,off)
  }
  const count=cap.input.length/17,answer=new Float32Array(count*6);
  const out=gl.createBuffer(),target=gl.TRANSFORM_FEEDBACK_BUFFER;
  gl.bindBuffer(target,out);gl.bufferData(target,answer.byteLength,gl.STREAM_READ);
  gl.bindBufferBase(target,0,out);gl.enable(gl.RASTERIZER_DISCARD);
  gl.uniformMatrix4fv(gl.getUniformLocation(p,'vp9'),false,new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]));
  const sole=new Set(qa.soleLists.flat().map(x=>x/9)),samples=[];
  function sample(size,label,wrong=false){
   const cpu=qa.mesh(),u=cap.uniforms,origin=u.origin9.slice();
   if(wrong)origin[0]+=.001;
   gl.uniform4fv(gl.getUniformLocation(p,'bones9[0]'),cap.bones);
   gl.uniform4fv(gl.getUniformLocation(p,'spin9'),u.spin9);
   gl.uniform4fv(gl.getUniformLocation(p,'origin9'),origin);
   gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,count);gl.endTransformFeedback();
   gl.getBufferSubData(target,0,answer);if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL2 readback');
   let max=0,foot=0,normal=0;
   for(let i=0;i<count;i++){
    const j=i*6,k=i*9;
    const d=1000*Math.hypot(cpu[k]-answer[j],cpu[k+1]-answer[j+1],cpu[k+2]-answer[j+2]);
    max=Math.max(max,d);if(sole.has(i))foot=Math.max(foot,d);
    normal=Math.max(normal,Math.hypot(cpu[k+3]-answer[j+3],cpu[k+4]-80-answer[j+4],cpu[k+5]-answer[j+5]))
   }
   if(!Number.isFinite(max+foot+normal))throw Error('Nicht endlich');
   if(!wrong)samples.push({size,label,scale:origin[3],max,foot,normal,air:probe().air});
   return max
  }
  for(const size of (short?[4]:[4,7,10])){
   const T=qa.talente;T.set(null,1);for(let k=4;k<size;k++)T.plus(1,2,1);
   qa.keys.clear();qa.here(-70,185);qa.aim(0);qa.run(20);
   for(const [label,n] of [['Stand',2],['Sprint',21],['Wende',6],['Sprung',8]]){
    if(label==='Sprint'){qa.keys.add('w');qa.keys.add('shift')}
    if(label==='Wende')qa.aim(1.7);
    if(label==='Sprung')qa.act(' ');
    qa.run(n);const before=cap.draws;frame();if(cap.draws<=before)throw Error('Fehlende Zeichnung');
    sample(size,label)
   }
  }
  const witness=sample(0,'Kontrolle',true);
  return {count,sole:sole.size,draws:cap.draws,samples,witness}
 },process.env.AARE_PROBE==='kurz');
 console.log(JSON.stringify({browser:BROWSER,version:b.version(),hash,...report}));
 assert.equal(report.sole,391);assert.ok(report.count>1000&&report.witness>.8);
 for(const s of report.samples){
  assert.ok(s.max<.10&&s.foot<.10&&s.normal<.0002,JSON.stringify(s));
  assert.ok(Math.abs(s.scale-1.63*(1+.03*(s.size-4)))<1e-6);
  assert.equal(s.air,s.label==='Sprung')
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
