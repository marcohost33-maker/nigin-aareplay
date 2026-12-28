# Build a separate static-triangle path. Keep the reference for exact image tests.
# Only project triangles fully in front of the near plane here. All other
# triangles keep the original homogeneous clipper and reciprocal-depth fill.
def raster10(src):
 def part(a,b):
  i=src.index(a);return src[i:src.index(b,i)]
 tri=part(' function face(a,i,j,k,rgb,m){',' function horizon(cam)')
 fill=part(' function fill(x0,y0,w0,',' function clip(')
 early=part('  let a=1/w0','  const dx=x1-x0')
 shade=part('  let d=(w+t+s)/3','  if(w<near||s<near||t<near)')
 rest=fill[fill.index('  const dx=x1-x0'):]
 # Delay fog and packing until at least one pixel centre is in the screen bounds.
 small=''' function candidate10(x0,y0,w0,x1,y1,w1,x2,y2,w2,rgb,m){
'''+early+re.sub(r'\bb\b','blue',shade).replace('(w+t+s)','(w0+w1+w2)')+rest
 opt=tri.replace('function face(a,i,j,k,rgb,m)','function static10(i,rgb,m)').replace('const f=vp;', 'const f=vp,a=master,j=i+9,k=i+18;').replace('m===2&&a===master','m===2').replace(shade,'''  if(w>=near&&s>=near&&t>=near){
   candidate10(x,y,w,u,v,t,l,h,s,rgb,m);return
  }
'''+shade)
 src=edit(src,' function horizon(cam)',small+opt+' function horizon(cam)')
 src=edit(src,'const i=t*27;face(a,i,i+9,i+18,tones[t],kind[t])\n     }','static10(t*27,tones[t],kind[t])\n     }')
 return src
