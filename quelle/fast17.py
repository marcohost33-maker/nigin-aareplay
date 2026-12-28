# Project every packed actor / landmark vertex once. Keep the clip and fog math
# in one source. The unindexed fauna and the static world retain their paths.
def raster17(src):
 def part(a,b):
  i=src.index(a);return src[i:src.index(b,i)]
 tail=part('  let d=(w+t+s)/3',' function horizon(cam)')
 # In raster10, two more functions follow face before horizon.
 tail=tail[:tail.index('\n }')+3]
 body=""" let projection17=new Float64Array(0);
 function actor17(a,ids,count){
  if(projection17.length<3*meshEnd)projection17=new Float64Array(3*meshEnd);
  const p=projection17,f=vp;
  for(let n=0,i=0;n<meshEnd;n++,i+=9){
   const X=a[i],Y=a[i+1],Z=a[i+2],j=n*3;
   p[j]=X*f[0]+Y*f[4]+Z*f[8]+f[12];
   p[j+1]=X*f[1]+Y*f[5]+Z*f[9]+f[13];
   p[j+2]=X*f[3]+Y*f[7]+Z*f[11]+f[15]
  }
  for(let n=0;n<count;n+=3){
   const i=ids[n]*3,j=ids[n+1]*3,k=ids[n+2]*3;
   const m=Math.floor((a[3*i+4]+1.00001)*.25);
   if(weather&&m>=2&&m<=4){
    face(a,i*3,j*3,k*3,shade(a,i*3,m),m);continue
   }
   const w=p[i+2],t=p[j+2],s=p[k+2];
   if(w<near&&s<near&&t<near)continue;
   const x=p[i],u=p[j],l=p[k];
   if((x<-w&&u<-t&&l<-s)||(x>w&&u>t&&l>s))continue;
   const y=p[i+1],v=p[j+1],h=p[k+1];
   if((y<-w&&v<-t&&h<-s)||(y>w&&v>t&&h>s))continue;
   const rgb=shade(a,i*3,m);
"""+tail[:-2]+"  }\n }\n"
 src=edit(src,' function horizon(cam)',body+' function horizon(cam)')
 src=edit(src,'  for(let j=0;j<length;j+=3){','  if(!reference10&&!classic17)actor17(dyn,ids,length);\n  else for(let j=0;j<length;j+=3){')
 return edit(src,'let bypassCache=false','let classic17=false,bypassCache=false')
