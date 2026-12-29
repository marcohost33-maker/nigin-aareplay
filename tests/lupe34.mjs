import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const b=await createRequire(import.meta.url)('playwright').firefox.launch();
try{
 const p=await b.newPage({viewport:{width:375,height:780}});
 const errors=[];
 p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push('Netz')});
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(pathToFileURL(process.argv[2]).href,{timeout:120000});
 const first=await p.locator('tbody tr').first().innerText({timeout:5000});
 assert.match(first,/59,94.*6,63/);
 if(process.env.AARE_BELEGE)await p.screenshot({path:process.env.AARE_BELEGE+'/lupe34.png',fullPage:true});
 await p.locator('#next').click();assert.match(await p.locator('tbody tr').first().innerText(),/50,76.*4,25/);
 for(const width of [320,375,768]){
  await p.setViewportSize({width,height:740});
  const n=await p.evaluate(()=>{
   const sel=document.getElementById('which');
   for(const opt of sel.options){
    sel.selectedIndex=opt.index;sel.dispatchEvent(new Event('change'));
    if(document.documentElement.scrollWidth>innerWidth+1||document.querySelector('#body').rows.length!==4||document.querySelector('canvas').width===0)throw Error('Layout '+innerWidth+' '+opt.index)
   }
   return sel.options.length
  });
  assert.equal(n,27);console.log('Breite',width,'Fälle',n)
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
