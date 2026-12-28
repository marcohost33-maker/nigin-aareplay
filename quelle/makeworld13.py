# Preserve R12 assets. Replace the elevated unconnected decks with continuous ramps.
js=edit(js,'function bridge(x0,x1,z,y=3.2)',read('bridges13.js')+'\nfunction bridge(x0,x1,z,y=3.2)')
js=edit(js,'bridge(28,110,176,3.4);','for(const b of spans13)crossing13(b);')
js=edit(js,'bridge(-106,24,52,5.2);','')
js=edit(js,"box(-51,4.9,52,122,.45,6,'#c9bfa7');for(let j=0;j<8;j++)box(-103+j*14,5.4,55,1.1,1.1,.45,'#c7c9b9');","")
js=edit(js,'function coneTree(x,z,h,id){','function coneTree(x,z,h,id){if(spanAt13(x,z,3))return;')
js=edit(js,'return base+(0.94-base)*bank;',"""const flat=Math.min(Math.max(Math.abs(x+226)-84,Math.abs(z-245)-63),Math.max(Math.abs(x-256)-68,Math.abs(z+262)-44));
 return (base+(0.94-base)*bank)*Math.max(0,Math.min(1,flat/34));""")
js=edit(js,'base=terrain(xc,zc)+.2;box(xc,base','base=terrain(xc,zc);box(xc,base')
js=edit(js,"for(let k=0;k<24;k++){let z=-161+k*14,x=islandCenter(z);box(x,2.28,z,3,.06,13,'#cbbb97')}","""for(let z=-170;z<170;z+=2){let x=islandCenter(z),y=islandCenter(z+2);quad([x-1.5,2.13,z],[y-1.5,2.13,z+2],[y+1.5,2.13,z+2],[x+1.5,2.13,z],'#cbbb97')}""")
js=edit(js,"box(x,terrain(x,z)+.06,z,w,.045,d,'#a7a397')","xa13RoadSegment([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],'#a7a397')")
js=edit(js,'xa13RoadStats.segments!==300','xa13RoadStats.segments!==304')
js=edit(js,"box(-233,terrain(-233,140),140,110,.12,5,'#aba89c');box(-224,terrain(-224,-230),-230,100,.1,5,'#aaa69b');","")
