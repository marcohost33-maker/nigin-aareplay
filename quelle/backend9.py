# Keep authored terrain, simulation, interaction and the CPU rasterizer even when
# WebGL creation fails. No fake GL calls, shader compilation or uploads in this case.
js=edit(js,"if(!gl){window.apFail('aare','view');return;}","let cpuOnly=!gl;")
js=edit(js,'let avatarBuffer=gl.createBuffer(),avatarN=0;', 'let avatarBuffer=null,avatarN=0;')
js=edit(js,'const r90Stream=r90CreateStream(gl);',"""const r90Stream=gl?r90CreateStream(gl):null;
const streamInfo=()=>cpuOnly?null:r90Stream.state();""")
js=edit(js,'let r90GpuTimer=r90CreateGpuTimer(gl),','let r90GpuTimer=gl?r90CreateGpuTimer(gl):null,')
js=edit(js,'stream:()=>r90Stream.state(),gpu:()=>r90GpuTimer.stats()','stream:streamInfo,gpu:()=>r90GpuTimer?.stats()??null')
i=js.index('try{initGPU()}catch(e)');j=js.index('\n',i)
js=js[:i]+"""if(gl)try{initGPU()}catch(e){cpuOnly=true;console.warn('WebGL nicht bereit, CPU-Ansicht aktiv.')}"""+js[j:]
js=edit(js,'function resize(){if(gl.isContextLost())return;', 'function resize(){if(!cpuOnly&&gl.isContextLost())return;')
js=edit(js,'if(!xa6GpuLimits){const viewport=gl.getParameter','if(cpuOnly)xa6GpuLimits=[4096,4096];if(!xa6GpuLimits){const viewport=gl.getParameter')
js=edit(js,'function vqBufferSize(){const w=gl.', 'function vqBufferSize(){if(cpuOnly)return [c.width,c.height];const w=gl.')
js=edit(js,'function vqRasterUI(){const [w,h]=vqBufferSize();const aa=gl.', 'function vqRasterUI(){const [w,h]=vqBufferSize();const aa=!cpuOnly&&gl.')
js=edit(js,"let lost=false;c.addEventListener('webglcontextlost'","let lost=false;if(!cpuOnly)c.addEventListener('webglcontextlost'")
fragment=read('compact.glsl')
light=fragment.split('if(m>19.5&&m<20.5){')[1].split('}else if')[0]
frag9=fragment.split('varying float')[0]+"""varying float vFog,vShade;
varying vec3 vWorld,vColor,vSurfN;
uniform vec3 eye9,uFog;
uniform float day9;
void main(){
 vec3 n=vSurfN,col=vColor,d=eye9-vWorld;
 float range=length(d);
 vec3 view=d/max(range,.001);
"""+light.replace('uDay','day9')+' float haze='+fragment.split(' float haze=')[1]
skin9=read('skin9.js').replace('/*VERT9*/',read('skin9.glsl')).replace('/*FRAG9*/',frag9)
js=edit(js,'AP.mesh(true),camera','AP.prepare9(camera),camera')
js=js.replace("r90GpuTimer.reset();","r90GpuTimer?.reset();")
js=edit(js,"});c.addEventListener('webglcontextrestored'", "});if(!cpuOnly)c.addEventListener('webglcontextrestored'")
