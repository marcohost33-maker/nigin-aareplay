uniform vec3 uSight;uniform vec2 uVeil;
// Same formula as faded18() for the CPU view.
bool veil18(vec3 p,float trunk){
 float k=trunk>.5?uVeil.y*.75:uVeil.x;
 if(k<=0.)return false;
 vec3 a=uSight-uEye,b=p-uEye;
 float t=dot(a,b)/max(dot(a,a),.01),u=clamp(t,0.,1.);
 if(t>1.06)return false;
 float R=(.5+(trunk>.5?.75:.75+.8*uVeil.y)*u)*k,f=1.-smoothstep(.68*R,R,length(b-a*u));
 if(trunk<.5)f=max(f,k*(1.-smoothstep(.9,1.6,length(b))));
 f*=smoothstep(-.1,.15,p.y-uSight.y+(trunk>.5?.45:.35+.5*uVeil.y));
 return f>fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);
}
