#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying float vMaterial,vFog,vShade;
varying vec3 vWorld,vColor,vSurfN;
uniform vec3 uEye,uFog;
uniform vec4 uApOne,uApTwo;
uniform vec2 uFootXZ;
uniform sampler2D uAtlasGravel;
uniform float uDay,uTime,uWind,uLodMix,uLodKind;
#ifdef XA31_MASK
/*VEIL18*/#endif
void main(){
 float m=vMaterial;
 #ifdef XA31_MASK
 if((abs(m-2.)<.5||abs(m-10.)<.5||abs(m-17.)<.5||abs(m-19.)<.5)&&veil18(vWorld,step(abs(m-10.),.5)))discard;
 if(abs(uLodKind)>.5){
   float k=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);
   if((uLodKind>0.&&k<uLodMix)||(uLodKind<0.&&k>=uLodMix))discard;
 }
 #endif
 vec3 n=vSurfN;
 vec3 col=vColor;
 vec2 p=vWorld.xz;
 vec3 d=uEye-vWorld;
 float range=length(d);
 vec3 view=d/max(range,.001);
 vec2 tile=.047+.906*abs(fract(p*.18)*2.-1.);
 float grain=clamp((texture2D(uAtlasGravel,tile).g-.60)*1.55,-.26,.24);
 if(m>21.5){discard;}
 if(m>19.5&&m<20.5){
  vec3 base=col/max(.05,vShade);
  float rim=1.-clamp(abs(dot(view,n)),0.,1.);
  float sun=max(0.,dot(n,vec3(-.354,.793,.49)));
  float bounce=.94+.06*n.y;
  vec3 light=(vec3(.57,.61,.68)*(.92+.32*n.y)+vec3(.66,.51,.34)*sun+vec3(.38,.29,.19)*rim*rim*rim);
  col=base*light*mix(vec3(.43,.52,.63),vec3(1.),uDay)*bounce;
 }else if(m>.5&&m<1.5){
  float r=sin(p.y*1.7+p.x*.41-uTime*1.18+sin(p.x*.87+uTime*.3));
  float s=cos(p.x*1.9-p.y*3.7+uTime*.81+r);
  float rip=(r+.55*s)*(.026+.036*uWind)/(1.+range*.014);
  float f=1.-abs(view.y);
  vec3 water=mix(vec3(.01,.48,.47),vec3(.1,.78,.75),.41+.17*r)*(.35+.65*uDay);
  col=mix(water,uFog,.31*f*f)+rip+vec3(.84,.90,.75)*smoothstep(1.69,1.95,r+s)*.34*uDay;
 }else if(abs(m-5.)<.5||abs(m-7.)<.5){
  float canopy=sin(.74*p.x+.61*sin(p.y*1.35))*cos(p.y*1.16+.52*sin(p.x*2.42));
  float sun=smoothstep(-.53,.39,canopy+grain*.9);
  col*=mix(vec3(.69,.83,.93),vec3(1.09,1.065,.98),sun);
  col*=m>6.?vec3(1.12,1.045,.93)*(1.+grain*.83):vec3(.96,1.1,.99)*(1.+grain*.50);
  vec2 q=p-uFootXZ;
  float axis=dot(q,vec2(sin(uApOne.z),-cos(uApOne.z)));
  col*=1.-.59*exp(-5.4*max(0.,dot(q,q)-.73*axis*axis))*uApOne.w;
  // The same soft shadow under the nearest dog, which is larger.
  q=p-uApTwo.xy;axis=dot(q,vec2(sin(uApTwo.z),-cos(uApTwo.z)));
  col*=1.-.55*exp(-3.4*max(0.,dot(q,q)-.76*axis*axis))*uApTwo.w;
 }else if(m>1.5&&m<4.5){
  col=col*vec3(.89,1.12,.94)+vec3(.012,.019,.014)*uDay;
 }else if(m>8.5&&m<9.5){
  gl_FragColor=vec4(.11,.17,.12,.32*max(0.,1.-vColor.r)*(.54+.46*uDay));return;
 }else if(abs(m-11.)<.5){col=mix(vec3(.15,.32,.37),vec3(.99,.66,.33),1.-uDay);}
 float haze=min(.66,vFog+smoothstep(37.,260.,range)*.29);
 gl_FragColor=vec4(clamp(mix(col,uFog,haze),0.,1.),1.);
}
