# Inject the riverbank-specific shader into the host's two-program lifecycle.
i=js.index('const xa25Fragment=`')
j=js.index('function xa25Bindings',i)
js=js[:i]+'const xa25Fragment=`'+read('compact.glsl')+'`;\n'+js[j:]
js=edit(js,'const trial=xaTrail&&xaTrail.fast&&!S.geoMode','const trial=AP.compact()&&!S.geoMode')
js=edit(js,'if(xa25Active)gl.uniform2f(next.foot,S.p[0],S.p[2]);','if(xa25Active)gl.uniform2f(next.foot,...AP.position());')
js=edit(js,'xa27Fine()?48:96','48')
js=edit(js,'function xa27Budget(){return xa27Fine()?(xa20Budget===16?96:64):xa20Budget}',"function xa27Budget(){return xa25Active&&!xa25FineFault&&xa20Budget>0?(xa21Ext?96:48):xa20Budget}")
js=edit(js,'r100bFrame(camera);r94cSync(camera);','r100bFrame(camera);if(!AP.software(camera,elapsed)){r94cSync(camera);')
js=edit(js,'S.frame++;AP.present(now,xa25HadLast,elapsed);','}S.frame++;AP.present(now,xa25HadLast,elapsed);')
