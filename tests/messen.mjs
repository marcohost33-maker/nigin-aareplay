// Messungen in der laufenden Spieldatei. Der Browsertest nutzt sie mit kleinen Reihen, von Hand geht es ausfuehrlich:
//   node tests/messen.mjs gang [wenden|halten|springen] [von] [bis] [katze|fuchs] [felder|alle|steil|stufe]
//                                                                                   Pfoten am Boden, Folgen von bis bis-1
//   node tests/messen.mjs dinge [zahl] [folge]                                       freie Sicht dicht an Ballen, Felsen, Holz und Mauern
//   node tests/messen.mjs sicht                                                     freie Sicht auf das Tier an den drei Hochsitzen
//   node tests/messen.mjs garten [lagen] [folge]                                    freie Sicht auf den Fuchs im Garten des Atelierhauses
//   node tests/messen.mjs hang                                                      beide Tiere quer am Hang
//   node tests/messen.mjs flucht [zuflucht|busch|gras|oben|baum|fuchsbaum|gerade|haken|gabe|rennen|gehen] [folge] [hunde] [tier]   96 Begegnungen mit einem Hund
//   node tests/messen.mjs gelaende [raster in m]                                    Kamera und Sichtlinie ueber dem Boden
// AARE_FILE=<pfad> misst eine andere Fassung, AARE_BROWSER=chromium|firefox|webkit waehlt den Browser.
// Braucht das Paket playwright, laeuft mit Software-Rendering.
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {GAME, ROOT} from '../tools/pruefen.mjs';

export const FILE = pathToFileURL(process.env.AARE_FILE || join(ROOT, GAME)).href;
export const BROWSER = process.env.AARE_BROWSER || 'chromium';
export const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
// Firefox und WebKit zeichnen ohne Bildschirm kein WebGL: dort sichtbar starten, in der CI mit xvfb-run.
export function starten(playwright) {
  if (!playwright[BROWSER]) throw Error('AARE_BROWSER unbekannt: ' + BROWSER);
  const sichtbar = BROWSER !== 'chromium' && !!process.env.DISPLAY;
  return playwright[BROWSER].launch(BROWSER === 'chromium' ? {args: ARGS} : BROWSER === 'firefox' ? {headless: !sichtbar, firefoxUserPrefs: {'webgl.force-enabled': true, 'gfx.x11-egl.force-enabled': true}} : {headless: !sichtbar});
}
// Das Spiel zeichnet nur auf Anforderung (frame), damit der Lauf auf langsamen Rechnern gleich ablaeuft.
export function vorbereiten() {
  window.__AP_TEST__ = true; let now = 0;
  window.requestAnimationFrame = f => { if (f.name === 'render') window.tick = f; return 1; };
  window.frame = () => window.tick(now += 16.667);
}

// Laeuft im Browser. Zufaellige Steuerfolgen von je 150 Takten. `wo` waehlt den Start: 'felder' sind sechs freie Felder von
// eben bis steil, 'alle' ein zufaelliger Ort der ganzen Welt, 'steil' einer mit ueber 25 Grad Hang, 'stufe' einer an einer
// Stufe ueber 5 cm (Weg, Mauerfuss, Treppe). Sechs Felder allein zeigen zu wenig: dort war R20 tadellos, am Steilhang nicht.
// Alle Lagen stammen aus dem gezeichneten Netz, nicht aus den Angaben des Schrittplaners. Ein Kontaktpaar ist dieselbe
// tragende Pfote in zwei Takten nacheinander; gemessen wird der waagrechte Weg der Sohle. `nah` zaehlt unabhaengig von
// der Kontaktlogik jede Pfote, deren Sohle in beiden Takten unter 1 cm Hoehe ist; `landung` ist derselbe Weg vom letzten
// Takt in der Luft zum ersten am Boden, in dem der ganze Koerper noch fliegt, `anflugMm` der im Takt davor. `spaltMm` ist die Hoehe tragender Sohlen ueber
// dem Boden, `daneben` zaehlt die mit mehr als 15 mm Abstand, `schlimmste` nennt davon bis zu fuenf Fundstellen als
// [Folge, Takt, Pfote, mm, x, z]. `kippGrad` ist der Winkel zwischen Sohle und Boden: eine waagrechte Pfote am Hang beruehrt
// ihn mit einer Kante und faellt sonst nicht auf. `ruck` ist die Aenderung des senkrechten Rumpfausgleichs je Takt (nur Katze), `bahn` eine
// Pruefzahl des Laufwegs: zwei Fassungen mit gleicher Zahl unterscheiden sich nur im Bild, nicht in der Bewegung.
export function gang({art = 'wenden', von, bis, tier = 'katze', wo = 'felder', nahpunkt=false, detail33=false, trace34=false, wide37=false, norm37=false, scan38=false}) {
  const frames=[];
  const range37=[],pass38=[],wide38=[];
  const movement35={samples36:0,weighted36:0,vertical36:0,peakY36:0,allUnder36:[],under36:[],events:[],phases:Array.from({length:4},()=>Array(10).fill(0)),status:"",yaw:[],idle:0,limited:0,maxRun:0,nearPairs:0,nearOver:0,maxNear:0,freeOver:0,maxFree:0,slip:0,stanceSteps:0,stops:0,noSupport:0};
  let streak35=0;
  const zufall = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), felder = [];
  for (let z = -300; z <= 300; z += 20) for (let x = -360; x <= 360; x += 20) {
    let frei = true, lo = 1e9, hi = -1e9;
    for (let r = 0; r <= 24 && frei; r += 2) for (let k = 0; k < 24 && frei; k++) {
      const X = x + r * Math.cos(k * Math.PI / 12), Z = z + r * Math.sin(k * Math.PI / 12), h = qa.height(X, Z);
      frei = qa.valid(X, Z, .3); lo = Math.min(lo, h); hi = Math.max(hi, h);
    }
    if (frei) felder.push({x, z, relief: hi - lo});
  }
  felder.sort((a, b) => a.relief - b.relief);
  const hoch = qa.height, passt = {alle: () => true, steil: (x, z) => gefaelle(x, z) > .466, stufe: (x, z) => gefaelle(x, z) < .466 && (Math.abs(hoch(x + .05, z) - hoch(x - .05, z)) > .05 || Math.abs(hoch(x, z + .05) - hoch(x, z - .05)) > .05)}[wo];
  const gefaelle = (x, z) => Math.hypot(hoch(x + .4, z) - hoch(x - .4, z), hoch(x, z + .4) - hoch(x, z - .4)) / .8;
  const irgendwo = r => { for (;;) { const x = (r() - .5) * 760, z = (r() - .5) * 720; if (qa.valid(x, z, .3) && passt(x, z)) return {x, z}; } };
  const orte = [0, .1, .25, .45, .7, .95].map(q => felder[Math.floor((felder.length - 1) * q)]);
  // Fuchs: die vier Pfoten sind die letzten festen Koerper vor Beinen (4 x 6 x 12 x 9 Ecken) und Schwanz (6 x 16 x 13).
  const ecken = 270, ende = tier === 'fuchs' ? qa.fox.vertexCount - 4 * 6 * 12 * 9 - 6 * 16 * 13 : 0;
  const sohlen = netz => tier === 'katze' ? qa.soleLists : [0, 1, 2, 3].map(i => {
    // Die ganze Pfote zaehlt: am Hang liegt die bergseitige Kante hoeher als der tiefste Punkt, und ein fester Punktsatz
    // wandert nicht, wenn sich die Pfote mit dem Tier dreht.
    const a = (ende - (4 - i) * ecken) * 9; return Array.from({length: ecken}, (_, k) => a + k * 9);
  });
  qa.dogMode?.('keine'); if (probe().isCat !== (tier === 'katze')) qa.act('x');
  // Vorderster, hinterster, linkster und rechtester Punkt jeder Sohle, einmal im Stand auf ebenem Boden bestimmt.
  qa.keys.clear(); qa.here(orte[0].x, orte[0].z);
  // Optional canonical pose for the angle estimate. Preserve historical mode for archived runs.
  if(norm37)probe().hero.h=0;
  qa.run(30);
  const kanten = (netz => { const w = probe().hero.h, c = Math.cos(w), s = Math.sin(w); return sohlen(netz).map(l => [q => netz[q] * s - netz[q + 2] * c, q => netz[q] * c + netz[q + 2] * s].map(f => [l.reduce((a, b) => f(b) > f(a) ? b : a), l.reduce((a, b) => f(b) < f(a) ? b : a)])); })(qa.mesh());
  const kippung = (netz, i) => Math.atan(Math.hypot(...kanten[i].map(([a, b]) => (netz[a + 1] - hoch(netz[a], netz[a + 2]) - netz[b + 1] + hoch(netz[b], netz[b + 2])) / Math.max(.02, Math.hypot(netz[a] - netz[b], netz[a + 2] - netz[b + 2]))))) * 180 / Math.PI;
  const kipp = [], spalt = [], ruck = [], landung = [], anflug = []; let vorher = null, zuletzt = null;
  const kontakt = [], nah = [], stand = [0, 0, 0, 0, 0]; let takte = 0, luft = 0, laengste = 0, beine = 0, gestreckt = 0, bein = 0, aufStamm = 0, bahn = 2166136261; const daneben = [];
  // Stable vertex ids rather than a new nearest point at each tick. Record all
  // pairs, including pairs where the 5 mm proximity test would drop a sample.
  const scale33=tier==='katze'?1.63*qa.talente.me().scale:1;
  if(!Number.isFinite(scale33))throw Error('Skalierung');
  const flight33={count:0,under:0,deepest:0,peak:null,near:0,land:[]};
  const sole32=nahpunkt?[]:null;
  const rig={samples:0,supports:0,over:0,segmentError:0,max:0,supportMax:0,peak:null,case60:null};
  for (let folge = von; folge < bis; folge++) {
    streak35=0;
    const r = zufall(folge * 7919 + 17), ort = wo === 'felder' ? orte[folge % 6] : irgendwo(r);
    qa.keys.clear(); qa.here(ort.x, ort.z); let h = probe().hero; h.h = r() * 6.283 - 3.1416;
    let yaw = h.h, kurve = 0, geht = true, naechster = 0, alt = null; luft = 0; qa.keys.add('w');
    for (let n = 0; n < 150; n++) {
      if (n === naechster) {
        const k = r();
        if (k < .3) yaw = wrap(yaw + (r() < .5 ? -1 : 1) * (1.6 + 1.54 * r())); else if (k < .6) yaw = wrap(yaw + (r() < .5 ? -1 : 1) * (.5 + 1.1 * r()));
        kurve = k > .8 ? (r() * 2 - 1) * .06 : 0;
        const s = r(); qa.keys.delete('shift'); h.sneak = false; if (s < .45) qa.keys.add('shift'); else if (s > .85) h.sneak = true;
        naechster = n + 8 + Math.floor(r() * 40);
        if (art === 'halten') { geht = !geht || r() < .25; if (geht) qa.keys.add('w'); else qa.keys.delete('w'); }
        if (art === 'springen' && r() < .6) qa.act(' ');
      }
      yaw = wrap(yaw + kurve); qa.aim(yaw); qa.run(1); h = probe().hero; takte++;
      for (const v of [h.x, h.y, h.z]) bahn = Math.imul(bahn ^ Math.round(v * 1e5), 16777619);
      // Auf einem liegenden Stamm steht das Tier hoeher als der Boden der Karte: dort sagt der Abstand zum Boden nichts.
      const stamm = !h.air && Math.abs(h.y - hoch(h.x, h.z)) > .03; if (stamm) aufStamm++;
      const netz = qa.mesh(), bericht = probe().contactReport;
      const jetzt = sohlen(netz).map((liste, i) => {
        let x = 0, z = 0, spalt = 1e9; for (const o of liste) { x += netz[o]; z += netz[o + 2]; spalt = Math.min(spalt, netz[o + 1] - qa.height(netz[o], netz[o + 2])); }
        let points;
        if(sole32){
          if(!liste.length)throw Error('Leere Sohle');
          points=liste.map(o=>[netz[o],netz[o+2],1000*(netz[o+1]-qa.height(netz[o],netz[o+2]))]);
        }
        return {ys:detail33||trace34?liste.map(o=>netz[o+1]):null,u:h.paws?.[i]?.u??0,angle33:detail33?h.h+(h.paws?.[i]?.twist32||0):0,points,x: x / liste.length, z: z / liste.length, hoch: spalt, steht: !h.air && !stamm && (h.paws ? h.paws[i].stance : spalt < .004)};
      });
      jetzt.forEach((p, i) => { if (!p.steht) return; const mm = p.hoch * 1000; spalt.push(mm); kipp.push(kippung(netz, i)); if (Math.abs(mm) > 15) daneben.push([folge, n, i, +mm.toFixed(1), +h.x.toFixed(2), +h.z.toFixed(2)]); });
      if (tier === 'katze') { if (h.air) vorher = null; else { if (vorher !== null) ruck.push(Math.abs(bericht.shift - vorher) * 1000); vorher = bericht.shift; } }
      if (!h.air && !stamm) { const n = jetzt.filter(p => p.steht).length; stand[n]++; luft = n ? 0 : luft + 1; laengste = Math.max(laengste, luft); } else luft = 0;
      if (tier === 'katze' && h.paws && !h.air) h.paws.forEach((p, i) => {
        if (!jetzt[i].steht) return;
        // Huefte ueber der Pfote: der Rumpf neigt sich ab R19 laengs, ab R20 auch quer, die Huefte geht mit.
        const c = Math.cos(h.h), s = Math.sin(h.h), seite = i % 2 ? .145 : -.145, lz = i < 2 ? -.3 : .3, auf = seite * Math.sin(h.roll || 0) - lz * Math.sin(h.pitch || 0);
        const boden = Math.max(-.16, Math.min(.2, (qa.height(h.x + (p.x * c - p.z * s) * scale33, h.z + (p.x * s + p.z * c) * scale33) - h.y) / scale33 - auf));
        const l = Math.hypot(p.x - seite, .35 - (h.low ?? (h.sneak ? .075 : 0)) - boden, p.z - lz); beine++; bein = Math.max(bein, l); if (l > .4601) gestreckt++;
      });
      if(tier==='katze' && bericht.joints31){
        const j=bericht.joints31, dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
        for(let i=0;i<4;i++){
          const hip=j[3*i],knee=j[3*i+1],paw=j[3*i+2];
          const d=dist(hip,paw),upper=dist(hip,knee),lower=dist(knee,paw);
          if(!Number.isFinite(d+upper+lower))throw Error('Gelenk nicht endlich');
          rig.samples++;
          if(d>rig.max){rig.max=d;rig.peak=[folge,n,i,jetzt[i].steht]}
          if(d>.460000001)rig.over++;
          if(jetzt[i].steht){rig.supports++;rig.supportMax=Math.max(rig.supportMax,d)}
          rig.segmentError=Math.max(rig.segmentError,Math.abs(upper-.23),Math.abs(lower-.23));
          if(folge===60&&n===122&&i===0)rig.case60={d,upper,lower,support:jetzt[i].steht,hip,knee,paw};
        }
      }
      if(detail33){
        const m=movement35, speed=h.speed,planned=h.intent35??h.turn??0;
        m.status+=h.air?'A':stamm?'T':jetzt.reduce((v,x,i)=>v+(x.steht?1<<i:0),0).toString(16);
        m.yaw.push(Math.round(h.h*1e5));
        const limited=!h.air&&speed>.05&&Math.abs(planned)-Math.abs(h.turn||0)>1e-6;
        if(limited){m.limited++;m.maxRun=Math.max(m.maxRun,++streak35);if(Math.abs(h.turn)<.00001)m.stops++}
        else streak35=0;
        if(!h.air&&!stamm){
          m.stanceSteps+=jetzt.filter(p=>p.steht).length;
          if(!jetzt.some(p=>p.steht))m.noSupport++;
          if(speed<.05)m.idle++;
        }
        if(!stamm&&!h.air)jetzt.forEach((p,i)=>{
          m.samples36++;
          if(p.hoch<-.0001)m.allUnder36.push([folge,n,i,p.steht,1000*p.hoch,h.speed,bericht.swingPass,bericht.shift])
        });
        if(alt&&!h.air&&!alt.luft)jetzt.forEach((p,i)=>{
          const last=alt[i];
          if(!last.points||!p.points)return;
          const phase=(last.steht?2:0)+(p.steht?1:0),counts=m.phases[phase];
          const u=h.paws?.[i]?.u??0;
          let heightScore=0,peak=-1,d10=-1,d15=-1,all=0,vertex=-1,dy=0;
          let dy38=0,id38=0;
          counts[0]++;
          for(let j=0;j<p.points.length;j++){
            const a=last.points[j],b=p.points[j];
            const hh=Math.max(Math.abs(a[2]),Math.abs(b[2])),dr=1000*Math.hypot(a[0]-b[0],a[1]-b[1]);
            if(!Number.isFinite(dr+hh))throw Error('Punktweg');
            all=Math.max(dr,all);
            if(scan38){
              const v=1000*(p.ys[j]-last.ys[j]);
              if(Math.abs(v)>Math.abs(dy38)){dy38=v;id38=j}
            }
            // Exponential weighting without a hard contact threshold.
            if(dr>heightScore)heightScore=Math.max(heightScore,dr*Math.exp(-hh/20));
            if(hh<=15)d15=Math.max(d15,dr);
            if(hh<=10)d10=Math.max(d10,dr);
            if(hh<=5&&dr>peak){peak=dr;vertex=j;dy=1000*(p.ys[j]-last.ys[j])}
          }
          if(scan38){
            // Micrometres, paired by position in the non-flight stream.
            pass38.push(Math.round(all*1000),Math.round(dy38*1000),id38);
            if(d15>10)wide38.push([folge,n,i,phase,d10,d15,all,dy38,id38])
          }
          const vy=Math.abs(p.ys[0]-last.ys[0])*1000;
          m.weighted36+=heightScore;m.vertical36+=vy;m.peakY36=Math.max(m.peakY36,vy);
          if(wide37&&(d10>10||vy>302)){
            let point=-1,offset=null;
            const along=p.points.map(([x,z,h],k)=>{
              const [a,b,y]=last.points[k];
              return Math.max(Math.abs(h),Math.abs(y))<=10?1000*Math.hypot(x-a,z-b):-1
            });
            if(d10>10){
              point=along.indexOf(d10);
              if(point<0)throw Error('Randpunkt fehlt');
              offset=[last.points[point][2],p.points[point][2]]
            }
            range37.push([folge,n,i,phase,d10,point,offset,vy,all,u])
          }
          if(d10>10)counts[1]++;
          if(d15>10)counts[2]++;
          if(peak>=0)counts[3]++;
          if(peak>10)counts[4]++;
          if(all>10)counts[5]++;
          counts[6]=Math.max(counts[6],all);
          counts[7]+=all;
          if(p.hoch<-.0001){counts[8]++;m.under36.push([folge,n,i,phase,p.hoch*1000,h.speed,bericht.swingPass,bericht.shift])}
          counts[9]=Math.min(counts[9],1000*p.hoch);
          if(peak>10)m.events.push([folge,n,i,phase,peak,vertex,last.points[vertex][2],p.points[vertex][2],dy,last.u,u,h.speed,!!h.paws?.[i]?.catch34]);
          if(peak<0)return;
          m.nearPairs++;m.maxNear=Math.max(m.maxNear,peak);m.slip+=peak;
          if(peak>10)m.nearOver++;
          if(!last.steht||!p.steht){m.maxFree=Math.max(m.maxFree,peak);if(peak>10)m.freeOver++}
        });
      }
      if(trace34)frames.push({folge,n,air:h.air,heading:h.h,turn:h.turn,speed:h.speed,xyz:[h.x,h.y,h.z],
        paws:jetzt.map((p,i)=>({x:p.x,z:p.z,gap:p.hoch*1000,stance:p.steht,
          twist:h.paws?.[i]?.twist32??0,u:h.paws?.[i]?.u??0,
          ...(scan38?{y:p.ys[0],goal:[h.paws[i].wx,h.paws[i].wz],width:h.paws[i].off,lift:h.paws[i].lift,shift:bericht.shift}:{}),
          maxVertical37:alt&&p.ys?Math.max(...p.ys.map((y,j)=>1000*Math.abs(y-alt[i].ys[j]))):null,
          maxPoint:alt&&p.points?Math.max(...p.points.map(([x,z],j)=>1000*Math.hypot(x-alt[i].points[j][0],z-alt[i].points[j][1]))):null,
          nearPoint:alt&&p.points?p.points.reduce((v,[x,z,y],j)=>{
            const [a,b,c]=alt[i].points[j];return Math.abs(y)<=5&&Math.abs(c)<=5?Math.max(v||0,1000*Math.hypot(x-a,z-b)):v
          },null):null,
          distance:alt?1000*Math.hypot(p.x-alt[i].x,p.z-alt[i].z):0}))});
      if(detail33&&h.air&&!h.climbing&&!h.perch&&!h.trunk)jetzt.forEach((p,i)=>{
        const mm=p.hoch*1000;flight33.count++;
        if(mm<-.1)flight33.under++;
        if(mm<flight33.deepest){flight33.deepest=mm;flight33.peak=[folge,n,i]}
        if(Math.abs(mm)<=5)flight33.near++
      });
      if(detail33&&alt?.luft&&!h.air)jetzt.forEach((p,i)=>{
        const a=alt[i];
        flight33.land.push([folge,n,i,p.steht,a.hoch*1000,p.hoch*1000,Math.hypot(p.x-a.x,p.z-a.z)*1000])
      });
      if (alt) jetzt.forEach((p, i) => {
        const weg = Math.hypot(p.x - alt[i].x, p.z - alt[i].z) * 1000;
        if(sole32 && p.steht && alt[i].steht){
          const before=alt[i].points;
          let low=0,peak=0,persistent=0,count=0,idx=0;
          for(let k=0;k<before.length;k++){
            const [x,z,h0]=before[k], [xx,zz,h1]=p.points[k],d=Math.hypot(xx-x,zz-z)*1000;
            if(!Number.isFinite(d+h0+h1))throw Error('Sohlenkoordinaten');
            if(h0<before[low][2])low=k;
            if(d>peak){peak=d;idx=k}
            if(Math.abs(h0)<=5&&Math.abs(h1)<=5){count++;persistent=Math.max(persistent,d)}
          }
          const [x,z,h0]=before[low], [xx,zz,h1]=p.points[low];
          sole32.push([folge,n,i,low,weg,1000*Math.hypot(xx-x,zz-z),h0,h1,peak,count,count?persistent:null]);
          if(detail33){
            const a=wrap(p.angle33-alt[i].angle33),k=sole32.at(-1);
            k.push(a,h.paws?.[i]?.twist32||0,idx,before[idx][2],p.points[idx][2]);
          }
        }
        if (p.steht && alt[i].steht) kontakt.push(weg); if (!h.air && p.hoch < .01 && alt[i].hoch < .01) (alt.luft ? landung : nah).push(weg);
      });
      if (alt?.luft && !h.air && zuletzt) anflug.push(...zuletzt);
      zuletzt = alt?.luft && h.air ? jetzt.map((p, i) => Math.hypot(p.x - alt[i].x, p.z - alt[i].z) * 1000) : null;
      alt = jetzt; alt.luft = h.air;
    }
  }
  qa.keys.clear();
  const zahl = a => ({paare: a.length, ueber10mm: a.filter(v => v > 10).length, ueber100mm: a.filter(v => v > 100).length, maxMm: +a.reduce((m, v) => Math.max(m, v), 0).toFixed(1), summeMm: Math.round(a.reduce((m, v) => m + v, 0))});
  const lage = (a, ...q) => { a.sort((x, y) => x - y); return q.map(v => +(a[Math.floor((a.length - 1) * v)] ?? 0).toFixed(1)); };
  return {...(scan38?{pass38,wide38}:{}),...(norm37?{edges37:kanten}:{}),...(wide37?{range37}:{}),...(trace34?{frames}:{}),...(detail33?{flight33,movement35}:{}),...(sole32?{sole32}:{}),rig:rig.samples?rig:null,takte, tier, wo, bahn: (bahn >>> 0).toString(16), aufStamm, kontakt: zahl(kontakt), nah: zahl(nah), landung: zahl(landung), anflugMm: lage(anflug, .5, .9), spaltMm: lage(spalt, 0, .01, .5, .99, 1), daneben: daneben.length, schlimmste: daneben.sort((a, b) => Math.abs(b[3]) - Math.abs(a[3])).slice(0, 5), kippGrad: lage(kipp, .5, .9, .99), ruckMm: lage(ruck, .5, .95, .99, 1), tragendePfoten: stand, laengsteLuftphase: laengste, standbeine: beine, ueberstreckt: gestreckt, laengstesBein: +bein.toFixed(3)};
}

// Laeuft im Browser. Strahlen vom Auge zu 24 Netzpunkten des Tiers gegen Laub, Holz, Haeuser und Gelaende der Welt.
// Ohne `garten` die Katze auf den drei Hochsitzen, mit `garten` so viele zufaellige Lagen des Fuchses am Atelierhaus,
// mit `dinge` ebenso viele auf dem Boden, 0 bis 3 m neben dem Rand eines hohen Dings. `drin`: das Auge steckt selbst darin.
// `ausgeblendet` (ab R18) ist dieselbe Formel, mit der Shader und CPU-Ansicht den Sichtkorridor freihalten.
export function sicht({blicke = 24, neigungen = [.06, .215, .5, .9], stufen = '1234', garten = 0, dinge = 0, folge = 1}) {
  const M = qa.world18(), zellen = new Map(), stoff = i => Math.floor((M[i + 4] + 1.00001) * .25), C = 4;
  for (let i = 0; i < M.length; i += 27) {
    const m = stoff(i); if (m === 3 || m === 4 || m === 9 || m > 21) continue;
    const x0 = Math.min(M[i], M[i + 9], M[i + 18]), x1 = Math.max(M[i], M[i + 9], M[i + 18]), z0 = Math.min(M[i + 2], M[i + 11], M[i + 20]), z1 = Math.max(M[i + 2], M[i + 11], M[i + 20]);
    if (x1 - x0 > 40 || z1 - z0 > 40) continue;
    for (let a = Math.floor(x0 / C); a <= Math.floor(x1 / C); a++) for (let b = Math.floor(z0 / C); b <= Math.floor(z1 / C); b++) { const k = a * 4096 + b; if (!zellen.has(k)) zellen.set(k, []); zellen.get(k).push(i); }
  }
  const verdeckt = (e, p) => {
    const d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], n = Math.ceil(Math.hypot(d[0], d[2])) + 1, war = new Set();
    for (let q = 0; q <= n; q++) {
      const k = Math.floor((e[0] + d[0] * q / n) / C) * 4096 + Math.floor((e[2] + d[2] * q / n) / C); if (war.has(k)) continue; war.add(k);
      for (const i of zellen.get(k) || []) {
        const ux = M[i + 9] - M[i], uy = M[i + 10] - M[i + 1], uz = M[i + 11] - M[i + 2], vx = M[i + 18] - M[i], vy = M[i + 19] - M[i + 1], vz = M[i + 20] - M[i + 2];
        const px = d[1] * vz - d[2] * vy, py = d[2] * vx - d[0] * vz, pz = d[0] * vy - d[1] * vx, det = ux * px + uy * py + uz * pz; if (Math.abs(det) < 1e-12) continue;
        const sx = e[0] - M[i], sy = e[1] - M[i + 1], sz = e[2] - M[i + 2], u = (sx * px + sy * py + sz * pz) / det; if (u < 0 || u > 1) continue;
        const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (v < 0 || u + v > 1) continue;
        const s = (vx * qx + vy * qy + vz * qz) / det, m = stoff(i); if (s < .012 || s > .985) continue;
        if ((qa.fades18 ? qa.fades18[m] : m === 2 || m === 10) && qa.faded18?.(e[0] + d[0] * s, e[1] + d[1] * s, e[2] + d[2] * s, m === 10) > .5) continue;
        return true;
      }
    }
    return false;
  };
  const neigen = v => { for (let i = 0; i < 400 && Math.abs(probe().pitch - v) > .03; i++) { qa.keys.clear(); qa.keys.add(probe().pitch < v ? 'arrowdown' : 'arrowup'); qa.run(1); } qa.keys.clear(); };
  const freieAnteile = () => {
    const cam = qa.camera(0), netz = qa.mesh(), schritt = Math.floor((probe().isCat ? probe().bytes / 36 : qa.fox.vertexCount) / 24); let frei = 0;
    for (let q = 0; q < 24; q++) { const o = q * schritt * 9; if (!verdeckt(cam.ey, [netz[o], netz[o + 1], netz[o + 2]])) frei++; }
    return [frei, Math.hypot(...cam.ey.map((v, i) => v - cam.tgt[i]))];
  };
  if (garten || dinge) {
    const zahl = garten || dinge, hoch = qa.tops.filter(t => t.kind !== 'ast' && t.y - qa.floor(t.x, t.z) > .7);
    let s = folge; const r = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const e = {einstellungen: 0, blind: 0, unterHalb: 0, sichtbar: 0, ...dinge && {drin: 0, neigung: 0}}; neigen(.215); qa.act('2');
    for (let versuch = 0; e.einstellungen < zahl && versuch < zahl * 40; versuch++) {
      const t = dinge && hoch[Math.floor(r() * hoch.length)], a = r() * 6.283, d = t && (t.r || Math.hypot(t.a, t.b)) + r() * 3;
      const x = t ? t.x + d * Math.cos(a) : -117.6 + (r() - .5) * 30, z = t ? t.z + d * Math.sin(a) : 114 + (r() - .5) * 26; if (!qa.valid(x, z, .05)) continue;
      qa.here(x, z); probe().hero.h = r() * 6.283; qa.aim(r() * 6.283); const [frei] = freieAnteile();
      if (dinge) { const {ey, tgt} = qa.camera(0); e.neigung = Math.max(e.neigung, Math.atan2(ey[1] - tgt[1], Math.hypot(ey[0] - tgt[0], ey[2] - tgt[2])) * 57.296); if (hoch.some(o => { const u = ey[0] - o.x, w = ey[2] - o.z; return ey[1] < o.y && ey[1] > o.lo && (o.r ? Math.hypot(u, w) < o.r * .8 : Math.abs(u * o.c + w * o.s) < o.a && Math.abs(w * o.c - u * o.s) < o.b); })) e.drin++; }
      e.einstellungen++; e.sichtbar += frei / 24; if (frei <= 2) e.blind++; if (frei < 12) e.unterHalb++;
    }
    if (dinge) e.neigung = Math.round(e.neigung);
    e.sichtbar = +(e.sichtbar / e.einstellungen).toFixed(3); return e;
  }
  if (!probe().isCat) qa.act('x');
  const aus = [];
  for (const j of qa.jobs.filter(q => q.cat)) {
    qa.here(j.x, j.z); qa.aim(0); qa.act('e'); qa.run(130);
    const e = {oben: !!probe().hero.perch, einstellungen: 0, blind: 0, unterHalb: 0, sichtbar: 0, kleinsterAbstand: 99}; aus.push(e);
    for (const n of neigungen) { neigen(n); for (const z of stufen) { qa.act(z); for (let k = 0; k < blicke; k++) {
      qa.aim(k * 2 * Math.PI / blicke); const [frei, abstand] = freieAnteile();
      e.einstellungen++; e.sichtbar += frei / 24; if (frei <= 2) e.blind++; if (frei < 12) e.unterHalb++;
      e.kleinsterAbstand = Math.min(e.kleinsterAbstand, abstand);
    } } }
    e.sichtbar = +(e.sichtbar / e.einstellungen).toFixed(3); e.kleinsterAbstand = +e.kleinsterAbstand.toFixed(2);
  }
  return aus;
}

// Laeuft im Browser. Beide Tiere laufen quer zum Hang, je Steigung an bis zu acht Stellen in beide Richtungen. `neigung` ist
// die Querneigung des gezeichneten Rumpfs in Grad (Median ueber spiegelbildliche Netzpunkte links und rechts, im Stand auf
// ebenem Boden einmal zugeordnet; positiv mit dem Hang), `talMm` die groesste Hoehe tragender Katzensohlen auf der Talseite ueber dem Boden.
export function hang({stufen = [[0, 5], [15, 20], [25, 45]]}) {
  const stellen = [], aus = [];
  for (let z = -370; z <= 370; z += 6) for (let x = -390; x <= 390; x += 6) {
    let frei = true; for (let k = 0; k < 8 && frei; k++) frei = qa.valid(x + 2.5 * Math.cos(k * Math.PI / 4), z + 2.5 * Math.sin(k * Math.PI / 4), .1); if (!frei) continue;
    const gx = (qa.height(x + .4, z) - qa.height(x - .4, z)) / .8, gz = (qa.height(x, z + .4) - qa.height(x, z - .4)) / .8;
    stellen.push({x, z, grad: Math.atan(Math.hypot(gx, gz)) * 180 / Math.PI, auf: Math.atan2(gx, -gz)});
  }
  for (const tier of ['katze', 'fuchs']) { if (probe().isCat !== (tier === 'katze')) qa.act('x');
    const lage = () => { const netz = qa.mesh(), h = probe().hero, c = Math.cos(h.h), d = Math.sin(h.h); return q => { const dx = netz[q] - h.x, dz = netz[q + 2] - h.z; return [dx * c + dz * d, netz[q + 1] - h.y, dx * d - dz * c]; }; };
    const eben = stellen.reduce((a, b) => a.grad < b.grad ? a : b); qa.keys.clear(); qa.here(eben.x, eben.z); qa.run(30);
    const punkte = [], ecken = tier === 'katze' ? probe().bytes / 36 : qa.fox.vertexCount, wo = lage();
    for (let q = 0; q < ecken * 9; q += 9) { const v = wo(q); if (Math.abs(v[0]) > .08 && Math.abs(v[2]) < .3 && v[1] > .55) punkte.push([q, ...v]); }
    const paare = []; for (const v of punkte) if (v[1] > 0) {
      let beste = null, weit = .02; for (const u of punkte) if (u[1] < 0) { const w = Math.hypot(u[1] + v[1], u[2] - v[2], u[3] - v[3]); if (w < weit) { weit = w; beste = u; } }
      if (beste) paare.push([v[0], beste[0]]);
    }
    for (const [von, bis] of stufen) {
    const wahl = stellen.filter(q => q.grad >= von && q.grad < bis), schritt = Math.max(1, Math.ceil(wahl.length / 8)), winkel = []; let talMm = 0;
    for (let i = 0; i < wahl.length; i += schritt) for (const s of [1, -1]) {
      const o = wahl[i], w = o.auf + s * Math.PI / 2; qa.keys.clear(); qa.here(o.x, o.z); probe().hero.h = w; qa.aim(w); qa.keys.add('w'); qa.run(8);
      for (let n = 0; n < 16; n++) {
        qa.run(1); const h = probe().hero, netz = qa.mesh(); if (h.air) continue;
        if (tier === 'katze') qa.soleLists.forEach((liste, k) => { if (h.paws[k].stance && (k % 2 ? 1 : -1) === s) talMm = Math.max(talMm, 1000 * liste.reduce((m, q) => Math.min(m, netz[q + 1] - qa.height(netz[q], netz[q + 2])), 1e9)); });
        const wo = lage(); for (const [q, p] of paare) { const u = wo(q), v = wo(p); winkel.push(-s * Math.atan2(u[1] - v[1], u[0] - v[0]) * 180 / Math.PI); }
      }
    }
    winkel.sort((p, q) => p - q); qa.keys.clear();
    aus.push({tier, von, bis, paare: paare.length, stellen: Math.ceil(wahl.length / schritt), neigung: +winkel[winkel.length >> 1].toFixed(1), talMm: +talMm.toFixed(1)});
  } }
  return aus;
}

// Laeuft im Browser. Auf einem Raster ueber alle freien Stellen: liegt das Auge ueber dem Boden, und verdeckt das Gelaende
// die Linie vom Auge zur Rumpfmitte (0,6 m)? Je Ort acht Richtungen, drei Neigungen, naechster und weitester Abstand.
export function gelaende({raster = 60}) {
  const aus = {lagen: 0, augeUnten: 0, verdeckt: 0, tiefstes: 99};
  const neigen = v => { for (let i = 0; i < 400 && Math.abs(probe().pitch - v) > .03; i++) { qa.keys.clear(); qa.keys.add(probe().pitch < v ? 'arrowdown' : 'arrowup'); qa.run(1); } qa.keys.clear(); };
  for (const n of [.06, .215, .5]) { neigen(n); for (const stufe of '14') { qa.act(stufe);
    for (let z = -300; z <= 300; z += raster) for (let x = -360; x <= 360; x += raster) {
      if (!qa.valid(x, z, .3)) continue; qa.here(x, z);
      for (let k = 0; k < 8; k++) {
        qa.aim(k * Math.PI / 4); const e = qa.camera(0).ey, y = probe().hero.y + .6, frei = e[1] - qa.height(e[0], e[2]); let zu = false;
        for (let q = 1; q < 40 && !zu; q++) { const u = q / 40; zu = e[1] + (y - e[1]) * u < qa.height(e[0] + (x - e[0]) * u, e[2] + (z - e[2]) * u); }
        aus.lagen++; aus.tiefstes = Math.min(aus.tiefstes, frei); if (frei < .12) aus.augeUnten++; if (zu) aus.verdeckt++;
      }
    }
  } }
  aus.tiefstes = +aus.tiefstes.toFixed(2); return aus;
}

// Laeuft im Browser. Ein Hund sieht das Tier auf freier Wiese aus 9 bis 18 m. Eine halbe Sekunde nach dem Beginn der Jagd laeuft
// es auf die gewaehlte Weise los und aendert den Plan nicht mehr: ein einfacher Spieler, kein guter. `sicher` heisst, der Hund gibt
// auf oder hat in 22 Sekunden nichts erreicht, `ungesehen` zaehlt Begegnungen, in denen er gar nicht jagte. Jede Weise trifft
// auf dieselben Begegnungen. `zuflucht` nimmt das Naechste aus Busch, hohem Platz und Baum, `gerade` rennt nur davon.
// `zoegern` sind die Takte bis dahin. `gabe` rennt davon und drueckt die Spezialfaehigkeit, sobald der Hund dicht dran ist. `werte` sind verteilte Punkte je Tier.
export function flucht({historisch = false, art = 'busch', folge = 1, zahl = 48, hunde = 'wach', tier = '', werte, zoegern = 30, takte = 1320}) {
  let s = folge * 7919 + 13; const r = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const D = Math.hypot, busch = qa.hides.filter(t => t.kind === 'busch'), oben = qa.tops.filter(t => t.kind !== 'ast' && t.kind !== 'stamm' && t.y - qa.floor(t.x, t.z) > 1.06), katze = tier ? tier === 'katze' : art === 'baum' || art === 'zuflucht';
  const ziele = {busch, gehen: busch, gras: qa.hides.filter(t => t.kind === 'gras'), oben, baum: qa.climbs, fuchsbaum: qa.climbs, zuflucht: [...busch, ...oben, ...qa.climbs]}[art], aus = {art, folge, hunde, sicher: 0, erwischt: 0, ungesehen: 0, offen: 0, davonDistanz: 0, keinOrt: 0, sekunden: 0};
  const frei = (q, a, weit) => { let m = 0; while (m < weit && qa.valid(q.x + m * Math.sin(a), q.z - m * Math.cos(a), .2)) m += .5; return m; };
  aus.isoliert=!historisch && typeof qa.trial27 === 'function';
  qa.dogMode(hunde); qa.keys.clear();
  for (let k = 0; k < zahl; k++) {
    // Older releases lack per-dog events. Preserve their measurement only for cross-checks.
    const einzeln=aus.isoliert, hund=k%6;
    let d = einzeln ? {hx:qa.homes27[hund][0], hz:qa.homes27[hund][1]} : qa.dogs[hund], ort = null;
    for (let i = 0; i < 200 && !ort; i++) {
      const w = r() * 6.283, weit = 9 + 9 * r(), x = d.hx + 18 * (r() - .5), z = d.hz + 18 * (r() - .5), X = x + weit * Math.cos(w), Z = z + weit * Math.sin(w);
      if (qa.valid(x, z, .3) && qa.valid(X, Z, .3) && qa.visible13({x, z}, {x: X, z: Z})) { ort = [x, z]; Object.assign(d, {x: X, z: Z, y: qa.floor(X, Z), h: Math.atan2(x - X, Z - z), state: 'streift', t: 9, doubt: 0, calm: 0, knows: false, since: 0, goal: null, plan: [], speed: 0, stuck: 0, lost: 0, sees: false}); }
    }
    if (!ort) { aus.keinOrt++; continue; }
    if(einzeln) d=qa.trial27({hund,seed:folge*7919+13+k,katze,x:ort[0],z:ort[1],X:d.x,Z:d.z});
    else qa.here(...ort);
    if (probe().isCat !== katze) qa.act('x'); if(probe().isCat !== katze) throw Error('Tierwechsel fehlgeschlagen'); qa.talente?.set(werte); let distanz = false, jagd = -1, ziel = null, ende = '', kurs = 0, haken = 0;
    for (let i = 0; i < takte && !ende; i++) {
      if (d.state === 'jagt' && jagd < 0) jagd = i; const q = qa.hero(), nah = D(q.x - d.x, q.z - d.z);
      if (jagd >= 0 && i >= jagd + zoegern + (einzeln ? 0 : 1) && !ziel) { kurs = Math.atan2(q.x - d.x, d.z - q.z); ziel = !ziele ? {} : ziele.map(t => ({t, a: D(t.x - q.x, t.z - q.z), b: D(t.x - d.x, t.z - d.z)})).filter(e => e.a < e.b + 3).sort((a, b) => a.a - b.a)[0]?.t || {x: q.x + 9 * (q.x - d.x), z: q.z + 9 * (q.z - d.z)}; }
      if (ziel) {
        qa.keys.add('w'); if (art !== 'gehen') qa.keys.add('shift');
        if (art === 'rennen') { if (i % 12 === 0) { let best = 0, blick = 0; for (let a = 0; a < 6.28; a += .3927) { const m = frei(q, a, 24), v = Math.min(m, 14) + .8 * D(q.x + m * Math.sin(a) - d.x, q.z - m * Math.cos(a) - d.z); if (v > best) { best = v; blick = a; } } qa.aim(blick); } }
        else if (!ziele) {
          // Geradeaus, um Hindernisse herum. Mit `haken` schlaegt das Tier zur Seite aus, sobald der Hund dicht dran ist.
          if (art === 'haken' && nah < 6 && i > haken + 30) { haken = i; const l = frei(q, kurs - 1.3, 12), m = frei(q, kurs + 1.3, 12); kurs += m >= l ? 1.3 : -1.3; }
          if (frei(q, kurs, 5) < 5) kurs += [.4, -.4, .8, -.8, 1.2, -1.2, 1.6, -1.6, 2.2, -2.2, 3.1].find(a => frei(q, kurs + a, 7) >= 7) || 0;
          if (art === 'gabe' && nah < 5 && !q.air && qa.talente.ready()) { haken = i; qa.act('e'); }
          if (haken && i === haken + 9) kurs = Math.atan2(q.mx, -q.mz); if (art !== 'gabe' || !haken || i > haken + 8) qa.aim(kurs);
        } else {
          const l = D(ziel.x - q.x, ziel.z - q.z), hoch = ziel.y !== undefined && ziel.R === undefined; qa.aim(Math.atan2(ziel.x - q.x, q.z - ziel.z));
          if (ziel.kind && !hoch && l < .6 || q.top === ziel || q.trunk || q.top?.kind === 'ast') qa.keys.clear(); else if (hoch && !q.air && l < 4 && q.speed < 3) qa.act(' ');
        }
      }
      if(einzeln){
        qa.run(1);
        if(d.state==='jagt'&&jagd<0)jagd=i+1;
        const e=d.ende27;
        if(!e)continue;
        if(e.hund!==hund||e.tier!==+katze||jagd<0)throw Error('Ungültige Jagdzuordnung');
        if(e.art==='fang')ende='erwischt';
        else if(e.art==='heim'||e.art==='distanz'){
          ende='sicher';if(e.art==='distanz')aus.davonDistanz++;
        }else throw Error('Unbekanntes Jagdende');
        if(qa.talente.count()!==+(ende==='sicher'))throw Error('Fluchtzähler weicht ab');
        aus.sekunden+=(i+1-jagd)/60;
        continue;
      }
      // Keep the historical observation window. Count a distance escape inside the residual group
      // only if this dog leaves active range AND the game actually grants a point in that very tick.
      const verfolgt=jagd>=0 && d.hot && !d.far;
      const vor=verfolgt?qa.talente?.count():undefined;
      qa.run(1);
      if(verfolgt && d.far && !d.hot && Number.isFinite(vor) && qa.talente?.count()===vor+1)distanz=true;
      if (d.state === 'froh') ende = 'erwischt'; else if (jagd >= 0 && d.state === 'heim') ende = 'sicher'; if (ende && jagd >= 0) aus.sekunden += (i - jagd) / 60;
    }
    if(distanz && !ende && jagd>=0)aus.davonDistanz++;
    qa.keys.clear(); aus[jagd < 0 ? 'ungesehen' : ende || 'offen']++;
  }
  aus.sekunden = +(aus.sekunden / Math.max(1, aus.sicher + aus.erwischt)).toFixed(1); return aus;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [was = 'gang', art = 'wenden', von = '64', bis = '128', tier = 'katze', wo = 'felder'] = process.argv.slice(2);
  if (!['gang', 'sicht', 'garten', 'dinge', 'hang', 'flucht', 'gelaende'].includes(was) || was === 'gang' && (!['wenden', 'halten', 'springen'].includes(art) || !['katze', 'fuchs'].includes(tier) || !['felder', 'alle', 'steil', 'stufe'].includes(wo))) throw Error('Aufruf: messen.mjs gang [wenden|halten|springen] [von] [bis] [katze|fuchs] [felder|alle|steil|stufe]  oder  messen.mjs sicht  oder  messen.mjs gelaende [raster]');
  const browser = await starten(createRequire(import.meta.url)('playwright'));
  const page = await browser.newPage({viewport: {width: 640, height: 400}});
  await page.addInitScript(vorbereiten); await page.goto(FILE);
  console.log(JSON.stringify(was === 'gang' ? await page.evaluate(gang, {art, von: +von, bis: +bis, tier, wo}) : was === 'sicht' ? await page.evaluate(sicht, {}) : was === 'garten' ? await page.evaluate(sicht, {garten: +art || 600, folge: +von}) : was === 'dinge' ? await page.evaluate(sicht, {dinge: +art || 600, folge: +von}) : was === 'hang' ? await page.evaluate(hang, {}) : was === 'flucht' ? await page.evaluate(flucht, {art: art === 'wenden' ? 'busch' : art, folge: process.argv[4] ? +von : 1, hunde: process.argv[5] || 'wach', tier: process.argv[6] || '', zahl: 96, zoegern: 60}) : await page.evaluate(gelaende, {raster: +art || 30}), null, 1));
  await browser.close();
}
