# Baut die Spieldatei (Name aus STAND) aus den Quellen in diesem Ordner. Nur Standardbibliothek, kein Netz.
#   python quelle/build.py             schreibt die Spieldatei neu
#   python quelle/build.py --pruefen   vergleicht den Neubau Byte fuer Byte, schreibt nichts (Exit 1 bei Abweichung)
# Danach: node tools/pruefen.mjs schreiben   erneuert SHA256SUMS.txt
from pathlib import Path
import re,base64,hashlib,json,sys
if sys.argv[1:] not in ([],['--pruefen']):sys.exit('Aufruf: build.py [--pruefen]')
D=Path(__file__).resolve().parent
STAND='R40' # einzige Stelle: Dateiname, Titel und die Texte im Spiel folgen daraus
read=lambda f:(D/f).read_text(encoding='utf-8')
a=read('aarewelt.html')
cat=read('katze.js')
def digest(s):return base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()
def edit(s,x,y):
 if s.count(x)!=1:raise ValueError((s.count(x),x[:90]))
 return s.replace(x,y)
head,a=a.split('<body>',1)
head=re.sub('<title>.*?</title>','<title>NIGIN Aareplay '+STAND+' · Freies Aaretal</title>',head)
head=head[:head.index('<style')] 
a,js=a.split("<script>'use strict';",1)
js="'use strict';"+js.split('\n})();\n\n(function(){\n \'use strict\';\n const photo=')[0]
if 'nx-lab-script' in js:raise ValueError('legacy script')
canvas=re.search('<canvas id="view".*?</canvas>',a).group()
a=a.replace(canvas,'')
js=edit(js,'try{update(FIXED)}','try{AP.step(FIXED)}')
js=edit(js,"if($('xa30Finish').open||$('xa28Book').open||$('xa29Panel').open||!xa26Pass(now))return;","if(AP.paused()){last=0;accumulator=0;return;}")
js=edit(js,'const camera=perspectiveCam(elapsed);','const camera=AP.camera(elapsed);')
js=edit(js,'if(vqDpr!==(window.devicePixelRatio||1))resize();','if(AP.fit39()||vqDpr!==(window.devicePixelRatio||1))resize();')
# Setting a size clears the canvas, even when it returns to the old one before the next frame.
js=edit(js,'if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;','if(c.width!==w){c.width=w;c.empty40=true}if(c.height!==h){c.height=h;c.empty40=true}')
i=js.index('const fox31=x33Test()');j=js.index('if(ch){',i)
js=js[:i]+'''let ch=r100LifeCombine(AP.mesh(true),camera);'''+js[j:]
js=js.replace("niginStart2DFallback('aare','view'", "window.apFail('aare','view'")
js=js.replace("console.error(e);","window.apFail();console.error(e);")
js=edit(js,"if(!S.motionPaused&&!r77MenuOpen)S.time+=FIXED;","if(!S.motionPaused)S.time+=FIXED;")
js=edit(js,"const R90_MAX_DYNAMIC_BYTES = 4 * 1024 * 1024;","const R90_MAX_DYNAMIC_BYTES = 6 * 1024 * 1024;")
def source(parts):
 return '\n'.join(line for line in cat.splitlines() if line.startswith(tuple(parts)))
rig=source(['const assetLittleEndian=', 'function skinDecode(', 'function skinFrame(', 'const skinBind=', 'function skinDirectedFrame(', 'function skinMatrices(', 'function skinApply('])
s=json.loads(cat.split('const skinAsset=')[1].split(';')[0])
rig=edit(rig,'function skinApply(m,fr){','function skinApply(m,fr,mats){')
rig=edit(rig,'mats=skinMatrices(fr),v=m.v','v=m.v')
rig=edit(rig,'let len=Math.hypot(ax,ay,az);','let len=Math.sqrt(ax*ax+ay*ay+az*az);')
js=edit(js,"antialias:!matchMedia('(pointer: coarse)').matches","antialias:true")
js=edit(js,'gl_FragColor=vec4(clamp(pow(sky,vec3(.94)),0.,1.),1.);',read('alps.glsl')+'gl_FragColor=vec4(clamp(pow(sky,vec3(.94)),0.,1.),1.);')
js=edit(js,'if(tiles)gl.generateMipmap(gl.TEXTURE_2D);',"""if(tiles){
   gl.generateMipmap(gl.TEXTURE_2D);
   const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
   if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }""")
js=edit(js,'Math.min(1.25,Math.max(.48,sane(q,1)))','Math.min(1.65,Math.max(.48,sane(q,1)))')
js=edit(js,'Math.sqrt(4200000/(cssW*cssH))','Math.sqrt((q>1.3?6600000:4200000)/(cssW*cssH))')
# Sweep colours are independent of pose for both the tail and the four legs.
js=edit(js,'const limbBuffer=scratch(9*12),tailBuffer=scratch(13*16);',"""const limbBuffer=scratch(9*12),tailBuffer=scratch(13*16);
 const palette=(n,s,fn)=>{
  const lut=Array.from({length:n*s},(_,i)=>fn(Math.floor(i/s)/(n-1),i%s/s));
  return (u,v)=>lut[Math.round(u*(n-1))*s+Math.round(v*s)]
 };
 const legColour=palette(9,12,(u,v)=>blend(blend(red,gold,.30+.12*Math.sin(2*Math.PI*v)),dark,clamp((u-.35)*1.6,0,1)));
 const tailColour=palette(13,16,(u,v)=>blend(blend(red,gold,.36+.18*Math.cos(2*Math.PI*v)),cream,clamp((u-.72)*6,0,1)));""")
js=edit(js,'(u,v)=>blend(blend(red,gold,.30+.12*Math.sin(2*Math.PI*v)),dark,clamp((u-.35)*1.6,0,1)),limbBuffer','legColour,limbBuffer')
js=edit(js,'(u,v)=>blend(blend(red,gold,.36+.18*Math.cos(2*Math.PI*v)),cream,clamp((u-.72)*6,0,1)),tailBuffer','tailColour,tailBuffer')
js=edit(js,'float lint=.83+.21*strands+.10*noise','float lint=.91+.12*strands+.054*noise')
js=edit(js,'const r94bTreeStart=vertices.length/9;',read('bank.js')+read('umwelt23.js')+'\nconst r94bTreeStart=vertices.length/9;')
js=edit(js,'const baseStaticVertexCount=vertices.length/VERTEX_STRIDE;','const baseStaticVertexCount=vertices.length/VERTEX_STRIDE;\n'+read('aeste23.js'))
js=edit(js,'uniform sampler2D uLight1bDepth;', 'uniform vec4 uApOne,uApTwo;uniform sampler2D uLight1bDepth;'+read('sicht18.glsl').replace('//','\n//',1))
js=edit(js,' // R68 stable screen-space stipple',' if((bark>.5||material>1.5&&material<2.5)&&veil18(vWorld,bark))discard;\n // R68 stable screen-space stipple')
# Garden shrubs and blossoms are shaded in two early branches of their own.
js=edit(js,'if(leaf.a<.39)discard;','if(leaf.a<.39||veil18(vWorld,0.))discard;')
js=edit(js,'  vec3 houseColor=x31Shade();','  if((abs(vMaterial-17.)<.5||abs(vMaterial-19.)<.5)&&veil18(vWorld,0.))discard;\n  vec3 houseColor=x31Shade();')
js=edit(js,'// R61 local display-referred',read('grade')+'// R61 local display-referred')
js=edit(js,'gl.useProgram(next.program);','gl.useProgram(next.program);AP.light(next);')
# Keep a zero timestamp distinct from a fresh clock. One fixed step costs 1,000,000 credits.
js=edit(js,'let last=0,dtSum=0','let last=null,dtSum=0')
js=js.replace('last=0;accumulator=0','last=null;accumulator=0')
js=edit(js,'xa25HadLast=last>0','xa25HadLast=last!==null')
js=edit(js,'let elapsed=last?Math.max(0,(now-last)/1000):FIXED;last=now;',
 'if(!Number.isFinite(now)||now<0||!Number.isSafeInteger(Math.round(now*1000))||(xa25HadLast&&now<=last))return;const previous28=last,elapsed=xa25HadLast?(now-last)/1000:FIXED;last=now;')
js=edit(js,'accumulator+=Math.min(elapsed,.12);for(let steps=0;accumulator>=FIXED&&steps<7;steps++,accumulator-=FIXED){',
 'accumulator+=AP.cap(previous28,now);while(accumulator>=1000000){accumulator-=1000000;')
js=edit(js,'if(accumulator>=FIXED)accumulator=0;if(r59Benchmark)','if(r59Benchmark)')
js=edit(js,'gl.drawArrays(gl.TRIANGLES,0,ch.length/VERTEX_STRIDE);drawCount++','AP.draw(ch)')
js=edit(js,'document.body.appendChild(root);',"""$('legacy').appendChild(root);""")
js=edit(js,'S.frame++;if(xaTrail)xa25Sample(now,xa25StartTime);','S.frame++;AP.present(now,xa25HadLast,elapsed);if(xaTrail)xa25Sample(now,xa25StartTime);')
# Noise from whole numbers only. sin() of a large value differs between graphics chips and even between two
# compilations of one line, which showed as hard edges in clouds, snow and meadow on a phone.
exact='float hash(vec2 p){p-=121.*floor((p+.5)/121.);float a=(22.*p.x+1.)*p.x;a+=p.y-121.*floor((a+.5)/121.);a=(22.*a+1.)*a;return (a-121.*floor((a+.5)/121.)+.5)/121.;}'
js=edit(js,'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',exact)
js=edit(js,'float hash(vec2 p){return fract(sin(dot(p,vec2(41.2,289.4)))*591.22);}',exact)
# The same four corner values as hash(), worked out together: one step for both columns, one for all four corners.
four='''float noise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);i-=121.*floor((i+.5)/121.);vec2 x=vec2(i.x,i.x+1.);x*=22.*x+1.;x-=121.*floor((x+.5)/121.);
 vec4 k=vec4(x+i.y,x+i.y+1.);k*=22.*k+1.;k-=121.*floor((k+.5)/121.);k=(k+.5)/121.;return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);}'''
js=edit(js,'''float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}''',four)
js=edit(js,'''float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}''',four)
exec(read('makeworld13.py'))
exec(read('optimize.py'))
js=edit(js,'dpr=Math.min(3,Math.max(.5,sane(dpr,1)))','dpr=Math.min(2,Math.max(.5,sane(dpr,1)))')
js=edit(js,'function mesh(input){const p=pose(input),cs=',read('topology.js')+' function mesh(input,packed=false){const out=packed?small:expanded;const p=pose(input),cs=')
js=edit(js,'6*16*13,out=new Float32Array(count*9)','6*16*13,expanded=new Float32Array(count*9)')
js=edit(js,'v=part.baked;\n   for(let i=0;i<v.length;i+=9)', 'v=packed?part.unique:part.baked;\n   for(let i=0;i<v.length;i+=9)')
js=edit(js,'function append(data){for(let i=0;i<data.length;i+=9){const x=data[i],','''function append(data){
   if(packed){
    const limb=data===limbBuffer.o,buf=limb?limbBuffer:tailBuffer;
    transform(buf.v);transform(data.subarray(data.length-(limb?12:16)*54))
   }else transform(data)
  }
  function transform(data){for(let i=0;i<data.length;i+=9){const x=data[i],''')
# Planned paws also lead the fox through a jump: they tuck, reach and land without a cut.
js=edit(js,'const rawPlan=motion&&!air&&contacts?.[i]','const rawPlan=motion&&contacts?.[i]')
js=edit(js,'legs.push({hip,...ik,target,','legs.push({hip,...ik,target,normal:rawPlan?.normal,')
js=edit(js,'Number.isFinite(input.pitch)&&!air?clamp(input.pitch,-.22,.22)','Number.isFinite(input.pitch)?clamp(input.pitch,-.62,.62)')
# The body sinks smoothly when sneaking and on steep ground.
js=edit(js,'*.018*m,drop=sneak?.09:0, legs','*.018*m,drop=input.low??(sneak?.09:0), legs')
# The trunk also rolls across the slope: one rotation about its long axis after the pitch, paws stay planted.
js=edit(js,'const tilt=([x,y,z])=>[x,pivot+(y-pivot)*pc-z*ps,(y-pivot)*ps+z*pc];',
 'const roll=Number.isFinite(input.roll)?clamp(input.roll,-.35,.35):0,rc=Math.cos(roll),rs=Math.sin(roll);const tilt=([x,y,z])=>{const h=(y-pivot)*pc-z*ps;return [x*rc-h*rs,pivot+x*rs+h*rc,(y-pivot)*ps+z*pc]};')
js=edit(js,'return {legs,map,tail,bob,drop,pitch,pivot};','return {legs,map,tail,bob,drop,pitch,pivot,roll,tilt};')
js=edit(js,'pc=Math.cos(p.pitch),ps=Math.sin(p.pitch);let o=0;','pc=Math.cos(p.pitch),ps=Math.sin(p.pitch),rc=Math.cos(p.roll),rs=Math.sin(p.roll);let o=0;')
# Paws turn with the ground under them.
js=edit(js,'const lx=v[i]+anchor[0];let ly=','let lx=v[i]+anchor[0],ly=')
js=edit(js,"const paw=part.id.startsWith('paw'),","const paw=part.id.startsWith('paw'),dash=paw||part.id==='body'?0:input.dash||0,ear=/^(ear|inner)/.test(part.id)?dash:0,ec=Math.cos(ear),es=Math.sin(ear),flat=paw?p.legs[part.id[3]].normal:null,")
js=edit(js,'nz=v[i+5];const nx=v[i+3];','nz=v[i+5],nx=v[i+3];\n    if(flat){const [a,b,c]=flat,k=(a*v[i]+c*v[i+2])/(1+b),q=(a*nx+c*nz)/(1+b),y=v[i+1],m=ny,u=nx,w=nz;lx=anchor[0]+v[i]-a*k+a*y;ly=anchor[1]+b*y-a*v[i]-c*v[i+2];lz=anchor[2]+v[i+2]-c*k+c*y;nx=u-a*q+a*m;ny=b*m-a*u-c*w;nz=w-c*q+c*m;}')
js=edit(js,'ny=oldny*pc-nz*ps;nz=oldny*ps+nz*pc;}','ny=oldny*pc-nz*ps;nz=oldny*ps+nz*pc;}\n    if(!paw&&p.roll!==0){const dy=ly-p.pivot,oldx=lx,oldnx=nx;lx=oldx*rc-dy*rs;ly=p.pivot+oldx*rs+dy*rc;nx=oldnx*rc-ny*rs;ny=oldnx*rs+ny*rc;}')
js=edit(js,'if(p.pitch!==0)for(let i=0;i<tailPts.length;i++){const q=tailPts[i],dy=q[1]-p.pivot,z=q[2];q[1]=p.pivot+dy*pc-z*ps;q[2]=dy*ps+z*pc;}','if(p.pitch!==0||p.roll!==0)for(let i=0;i<tailPts.length;i++)tailPts[i]=p.tilt(tailPts[i]);')
js=edit(js,'{mesh,pose,solve,vertexCount:count','{mesh,pose,solve,indices,slots,pawSlots,vertexCount:count')
js=edit(js,'indices,slots,pawSlots,vertexCount:count,byteLength:out.byteLength','indices,slots,pawSlots,vertexCount:count,byteLength:expanded.byteLength')
# At a sprint the fox stretches its neck forward and lays its ears back.
js=edit(js,'    if(!paw&&p.pitch!==0){const dy=ly-p.pivot,oldz=lz','    if(ear){const y=ly-anchor[1]-1.27,z=lz+.62,m=ny,w=nz;ly=anchor[1]+1.27+y*ec-z*es;lz=z*ec+y*es-.62;ny=m*ec-w*es;nz=w*ec+m*es;}\n    if(dash){ly-=.09*dash;lz-=.07*dash;}\n    if(!paw&&p.pitch!==0){const dy=ly-p.pivot,oldz=lz')
exec(read('backend9.py'))
exec(read('fast10.py'))
exec(read('fast17.py'))
ap=read('ap.js').replace('/*SKIN9*/',skin9).replace('/*SAVE8*/',read('save8.js')).replace('/*TWIN*/',read('twin.js')+'\n'+read('practice17.js')).replace('/*JOURNEY*/',read('journey.js')+'\n'+read('detour.js')).replace('/*STRIDE*/',read('stride.js')).replace('/*DISPLAY*/',read('zeiten28.js')+'\n'+read('display.js').replace('/*MINUTE10*/',read('trial12.js'))+'\n'+raster17(raster10(read('soft11.js')))).replace('/*NAVIGATION*/',read('navigation.js')).replace('/*INDEXED*/',read('indexed.js')).replace('/*RECORD*/',read('record.js')).replace('/*RIG*/','const skinAsset='+json.dumps(s,separators=(',',':'))+';\n'+rig)
ap=edit(ap,'/*BLICK32*/',read('blick32.js'))
for tag,module in [('MAP13','atlas13.js'),('WORLD13','world13.js'),('ROUTE13','route13.js')]:ap=edit(ap,'/*'+tag+'*/',read(module))
ap=edit(ap,'/*LENS14*/',read('lens14.js'))
ap=edit(ap,'/*SCHWANZ23*/',read('schwanz23.js'))
ap=edit(ap,'/*SICHT18*/',read('sicht18.js'))
ap=edit(ap,'/*BODEN23*/',read('boden23.js'))
ap=edit(ap,'/*TALENTE25*/',read('talente25.js'))
ap=edit(ap,'/*MOVE23*/',read('lauf23.js'))
ap=edit(ap,'/*HUNDBILD23*/',read('hundbild23.js'))
ap=edit(ap,'/*TIERE23*/',read('hunde23.js')+read('falter23.js')+read('tiere23.js'))
ap=edit(ap,'/*STAUB24*/',read('staub24.js'))
ap=edit(ap,'/*TASTEN18*/',read('tasten18.js'))
ap=edit(ap,'/*PAD21*/',read('pad21.js'))
ap=edit(ap,'/*TEMPO22*/',read('tempo22.js'))
ap=edit(ap,'/*LAUF22*/',read('lauf22.js'))
ap=edit(ap,'/*LINK15*/',read('connection15.js'))
ap=edit(ap,'/*BRIEF15*/',read('brief15.js'))
ap=edit(ap,'/*BEIN31*/',read('bein31.js')+'\n'+read('sohle32.js'))
ap=edit(ap,'/*PRUEF20*/',read('pruef20.js')+'\n'+read('vergleich30.js'))
net=json.loads(read('edges14.json'))
if len(net['sizes'])!=1 or sum(net['runs'][::2])!=397*377:raise ValueError('invalid topology')
ap=edit(ap,'/*EDGE14*/',json.dumps(net['runs'],separators=(',',':')))
if ap.count('@STAND@')<2:raise ValueError('STAND fehlt')
ap=ap.replace('@STAND@',STAND)
js+='\nconst AP=(()=>{\n'+ap+'\n})();\n})();'
css=read('ap.css')+read('small9.css')+read('atlas13.css')+read('practice17.css')+read('tasten18.css')+read('pruef20.css')+read('spiel23.css')+read('talente25.css')
intro="""window.apFail=()=>{document.getElementById('apProblem').hidden=false};window.addEventListener('error',()=>{if(!window.apReady)window.apFail()});for(let name of ['keydown','keyup'])addEventListener(name,e=>{if(!window.apKey)return;e.stopImmediatePropagation();window.apKey(e)},true);"""
js=intro+'\n'+js
head=re.sub('script-src [^;]+;', "script-src 'sha256-"+digest(js)+"';",head)
head=re.sub('style-src [^;]+;', "style-src 'sha256-"+digest(css)+"';",head)
html=head+'<style>'+css+'</style></head><body><div hidden inert id="legacy">'+a+'<div id="nx-dialog" hidden></div></div><canvas id="view" tabindex="0" aria-label="Aareufer in 3D"></canvas>'+read('ap.ui').replace('<!--TUNE-->',read('practice17.ui')).replace('<!--KEYS18-->',read('tasten18.ui')).replace('<!--MAP13-->',read('atlas13.ui')).replace('<!--TALENTE25-->',read('talente25.ui')).replace('@STAND@',STAND)+'<div id="apProblem" hidden role="alert">Die 3D-Welt konnte nicht starten. WebGL prüfen und Datei neu öffnen.</div><noscript><p class="noScript">Diese Ansicht führt kein JavaScript aus, zum Beispiel eine Dateivorschau. Öffne die Datei in Safari, Chrome, Firefox oder Edge.</p></noscript><script>'+js+'</script></body></html>'
ziel=D.parent/('NIGIN_Aareplay_'+STAND+'.html')
neu=html.encode('utf-8')
if sys.argv[1:]:
 if not ziel.is_file() or ziel.read_bytes()!=neu:sys.exit('FEHLER   Neubau weicht von '+ziel.name+' ab')
 print('ok       Neubau bytegleich',hashlib.sha256(neu).hexdigest())
else:
 ziel.write_bytes(neu)
 print('gebaut  ',ziel.name,hashlib.sha256(neu).hexdigest())
