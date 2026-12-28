// WebGL 1 compact material. The full-material renderer and CPU keep their original paths.
// Reuse the exact lighting expression extracted from compact.glsl at build time.
const vSkin9=`/*VERT9*/`, fSkin9=`/*FRAG9*/`;
let skin9=null,skinFailed=false,markBuffer=null,current9=null,skipSkin=false;
const palette9=new Float32Array(22*12),none9=new Float32Array(0);
const skinStats={frames:0,staticBytes:0,poseBytes:0,failed:false};
function resetSkin9(){
 skin9=markBuffer=current9=null;skinFailed=false;
 Object.assign(skinStats,{frames:0,staticBytes:0,poseBytes:0,failed:false})
}
function initSkin9(){
 if(skin9||skinFailed)return skin9;
 let p,v,f;
 try{
  if(gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)<76||gl.getParameter(gl.MAX_VERTEX_ATTRIBS)<5)throw Error('skin limits');
  p=xa7Link(vSkin9,fSkin9);
  const fields=['p9','n9','c9','j9','w9'].map(k=>gl.getAttribLocation(p,k));
  const u=['vp9','bones9[0]','spin9','origin9','eye9','day9','uFog'].map(k=>gl.getUniformLocation(p,k));
  if(fields.some(i=>i<0)||u.some(x=>x===null))throw Error('skin layout');
  v=gl.createBuffer();f=gl.createBuffer();if(!v||!f)throw Error('skin allocation');
  const a=new Float32Array(cat.v.length/3*17);
  for(let i=0;i<cat.v.length/3;i++){
   let o=i*17;
   for(let k=0;k<3;k++){a[o+k]=cat.v[i*3+k];a[o+3+k]=cat.n[i*3+k];a[o+6+k]=cat.c[i*3+k]}
   for(let k=0;k<4;k++){a[o+9+k]=cat.j[i*4+k];a[o+13+k]=cat.w[i*4+k]}
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,cat.f,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
  if(gl.getError()!==gl.NO_ERROR)throw Error('skin upload');
  skinStats.staticBytes=a.byteLength+cat.f.byteLength;
  skin9={p,v,f,fields,u}
 }catch(e){
  skinFailed=skinStats.failed=true;
  if(v)gl.deleteBuffer(v);if(f)gl.deleteBuffer(f);if(p)gl.deleteProgram(p);
  console.warn('Digi Cat verwendet die CPU-Verformung.',e.message)
 }
 return skin9
}
function prepare9(cam){
 current9=null;
 if(isCat&&xa25Active&&!skipSkin&&initSkin9()){
  const state=drawCat(pose(hero),null,true);
  for(let i=0;i<22;i++)palette9.set(state.mats[i],12*i);
  current9={cam,state}
 }
 return mesh(true,!!current9)
}
function paintSkin9(){
 if(!current9)return;
 const {cam,state}=current9,{p,v,f,fields,u}=skin9,{cs,sn,cp,sp,shift}=state;
 const previous=active9;
 gl.useProgram(p);
 gl.uniformMatrix4fv(u[0],false,cam.mat);gl.uniform4fv(u[1],palette9);
 gl.uniform4f(u[2],cs,sn,cp,sp);gl.uniform4f(u[3],hero.x,hero.y+.43*sc+shift,hero.z,sc);
 gl.uniform3fv(u[4],cam.ey);gl.uniform1f(u[5],[1,.74,.35][S.day]);
 gl.uniform3fv(u[6],[[.69,.79,.80],[.81,.77,.67],[.28,.36,.47]][S.day]);
 gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f);
 for(let i=0;i<5;i++){
  const loc=fields[i];gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc,i<3?3:4,gl.FLOAT,false,68,[0,12,24,36,52][i])
 }
 gl.drawElements(gl.TRIANGLES,cat.f.length,gl.UNSIGNED_SHORT,0);drawCount++;
 skinStats.frames++;skinStats.poseBytes=palette9.byteLength+32;
 for(const loc of fields)gl.disableVertexAttribArray(loc);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);gl.useProgram(previous);
 gl.bindBuffer(gl.ARRAY_BUFFER,avatarBuffer);
 for(const [key,i] of Object.entries(attr)){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,key==='position'?0:key==='normal'?12:24)
 }
 current9=null
}
let active9=null;
