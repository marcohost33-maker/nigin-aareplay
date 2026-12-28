 // Panorama built from continuous look directions. Stable under translation.
 vec2 bearing=dir.xz/max(.001,length(dir.xz));
 vec2 b=bearing+vec2(2.34,1.77);
 float h=dir.y;
 float peaks=.052+noise(b*4.1)*.122+noise(b*17.)*.049+noise(b*49.)*.018+noise(b*140.)*.005;
 float sunlit=smoothstep(.42,.57,noise(b*16.-h*8.)+.24*noise(b*52.+h*12.));
 float snow=smoothstep(.134,.167,h+.05*noise(b*37.+h*12.)-.021*sunlit);
 float distLight=.52+.48*uDay;
 vec3 slope=mix(vec3(.28,.44,.55),vec3(.58,.69,.72),sunlit);
 slope=mix(slope,mix(vec3(.7,.82,.89),vec3(1.,.956,.82),sunlit),snow*.93);
 slope=mix(slope,vec3(.73,.83,.84),.66*(1.-smoothstep(.012,.16,h)));
 sky=mix(sky*vec3(.88,1.01,1.08),slope*distLight,1.-smoothstep(peaks-.001,peaks+.001,h));
 float hills=.025+.068*noise(b*6.9)+.018*noise(b*31.)+.004*noise(b*250.);
 vec3 firs=mix(vec3(.185,.365,.38),vec3(.43,.61,.61),.19+.62*noise(b*29.+h*16.));
 firs=mix(firs,vec3(.65,.79,.78),.55*(1.-smoothstep(.01,.11,h)));
 sky=mix(sky,firs*distLight,1.-smoothstep(hills-.001,hills+.001,h));
 float glow=pow(max(0.,dot(dir,normalize(vec3(.77,.23,-.59)))),18.);
 sky+=glow*vec3(.25,.145,.042)*(.5+.50*uDay);
