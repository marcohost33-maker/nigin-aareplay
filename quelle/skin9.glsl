#ifdef GL_FRAGMENT_PRECISION_HIGH
#define R94_SHARED highp
#else
#define R94_SHARED mediump
#endif
attribute vec3 p9,n9,c9;
attribute vec4 j9,w9;
uniform mat4 vp9;
uniform vec4 bones9[66],spin9,origin9;
uniform R94_SHARED vec3 eye9;
uniform R94_SHARED float day9;
varying R94_SHARED vec3 vWorld,vColor,vSurfN;
varying R94_SHARED float vFog,vShade;
void bone(float id,float weight,inout vec3 pos,inout vec3 n){
 int k=int(id)*3;
 vec4 a=bones9[k],b=bones9[k+1],c=bones9[k+2],v=vec4(p9,1.0);
 pos+=weight*vec3(dot(a,v),dot(b,v),dot(c,v));
 n+=weight*vec3(dot(a.xyz,n9),dot(b.xyz,n9),dot(c.xyz,n9));
}
vec3 turn9(vec3 a){
 float z=a.y*spin9.w+a.z*spin9.z;
 return vec3(a.x*spin9.x-z*spin9.y,a.y*spin9.z-a.z*spin9.w,a.x*spin9.y+z*spin9.x);
}
void main(){
 vec3 pos=vec3(0.),n=vec3(0.);
 bone(j9.x,w9.x,pos,n);bone(j9.y,w9.y,pos,n);
 bone(j9.z,w9.z,pos,n);bone(j9.w,w9.w,pos,n);
 pos=origin9.xyz+turn9((pos-vec3(0.,.43,0.))*origin9.w);
 n=normalize(turn9(dot(n,n)>1.e-16?n:n9));
 vWorld=pos;vSurfN=n;
 float diffuse=max(0.,dot(n,normalize(vec3(-.4,.9,.55))));
 vShade=(.54+.56*diffuse)*mix(.37,1.,day9);
 vColor=c9*vShade;
 vFog=clamp((distance(pos,eye9)-205.)/940.,0.,.55);
 gl_Position=vp9*vec4(pos,1.);
}
