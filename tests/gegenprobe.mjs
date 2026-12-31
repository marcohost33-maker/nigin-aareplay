// Prueft die Pruefungen: baut je einen Fehler in eine Kopie der Spieldatei ein und laesst den Test laufen, der ihn finden soll.
//   node tests/gegenprobe.mjs [Suchwort]     alle Fehler oder nur die mit passendem Namen
// Bestanden heisst: genau dieser Test wird rot, und zwar durch eine Zusicherung. Absturz, Zeitgrenze oder ein Test, der gar
// nicht lief, zaehlen nicht. AARE_PARALLEL setzt, wie viele nebeneinander laufen (Vorgabe: halb so viele wie Kerne).
import {wertung} from './wertung28.mjs';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {availableParallelism, tmpdir} from 'node:os';
import {join} from 'node:path';
import {GAME, ROOT, inline} from '../tools/pruefen.mjs';

// [Name, Zeuge, Stelle im Spiel, Ersatz, Testdatei, [zweite Stelle, Ersatz]]
const FEHLER = [
  ['Standpfote gleitet mit', 'Pfoten am Boden \\(katze\\)', '}else{foot.x=ox;foot.z=oz}', '}else{pawPlace(p,foot,foot.x,foot.z,cs,sn)}'],
  ['Pfote wird beim Aufkommen mitgenommen', 'Pfoten am Boden \\(katze\\)', 'pawPlace(p,foot,...pawBound(p,i,...pawLocal(p,foot,p.x,p.z,cs,sn),pawRise(p,i,sole23(foot.wx,foot.wz))),cs,sn);pawPlant(p,foot)\n }\n const heading', 'pawPlace(p,foot,foot.x,foot.z,cs,sn);pawPlant(p,foot)\n }\n const heading'],
  ['Pfote bremst vor der Landung nicht ab', 'Pfoten am Boden \\(fuchs\\)', 'if(left<=4){', 'if(left<=0){'],
  ['Rumpf bleibt quer am Hang gerade', 'Quer am Hang', 'p.roll=ease(over*c-up*n/1.5,bank)', 'p.roll=0'],
  ['Fuchsbein rechnet ohne die Neigung', 'Pfoten an zufaelligen Orten \\(fuchs\\)', 'const up=p.air?0:hipRise19(p,i);', 'const up=0;'],
  ['Katzenbein reicht zu wenig nach unten', 'An der steilen Boeschung', 'lie:0,tilt:.16,', 'lie:0,tilt:.055,'],
  ['Rumpf kippt zur Bergseite', 'Quer am Hang', 'p.roll=ease(over*c-up*n/1.5,bank)', 'p.roll=ease(over*c-up*n/1.5,-bank)'],
  ['Pfoten bleiben am Hang waagrecht', 'Pfoten an zufaelligen Orten \\(fuchs\\)', 'f.gx=lerp(f.gx||0,a,k);f.gz=lerp(f.gz||0,b,k)', 'f.gx=f.gz=0'],
  ['An der Stufe zaehlt nur die Pfotenmitte', 'Pfoten an zufaelligen Orten \\(fuchs\\)', 'target:[foot.x,y+Math.min(clear,.2),foot.z]', 'target:[foot.x,y,foot.z]'],
  ['Katzenpfote an der Stufe zu wenig gehoben', 'Pfoten an seltenen Orten \\(katze\\)', 'stance[i]?clamp(aim-y,0,.32):0', 'stance[i]?clamp(aim-y,0,.044):0'],
  ['Fuchs legt sich nicht hin', 'Ausruhen', 'crouch:.09,lie:.09,', 'crouch:.09,lie:0,'],
  ['Kamera sieht Ballen und Felsen nicht', 'Kamera: Ballen', 'up=Math.max(up,Math.min(over,before,1.2))', ''],
  ['Kamera schlaegt vor dem Ballen nach oben um', 'Kamera: Ballen', 'const up=dt>0?lift25+pitch:lift+pitch', 'const up=lift+pitch'],
  ['Garten faellt aus dem Sichtkorridor', 'Garten am Atelierhaus', 'r:15,y:XA31.home.Y}', 'r:0,y:1e3}'],
  ['Stamm am Hochsitz bleibt dicht', 'Hochsitz', 'v.bark=go(v.bark,high?1:0)', 'v.bark=0'],
  ['Auge darf hinter einen Huegel', 'Kamera: Auge', 'high=overHill19(tgt,dx*hit,dz*hit,high);', ''],
  ['Schleichen im Trab', 'Schleichen ist', 'walk=p.walkMix&&i>1?.25*p.walkMix:0', 'walk=0'],
  ['Geraetetest wartet nicht auf die Grafik', 'Geraet pruefen: misst', 'gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,t.pixel);', ';'],
  ['Geraetetest hoert vor drei Bildern auf', 'Geraet pruefen: auch bei sieben', 'if(q.work.length<3||(', 'if(('],
  ['Geraetetest laesst langsame Geraete aus', 'Geraet pruefen: auch bei dreieinhalb', 'q=>q.work.length>=3', 'q=>q.work.length>=5'],
  ['Geraetetest misst ohne Ruhe davor', 'Geraet pruefen: misst', 'if(now-t.since<300*span20)return true;', ''],
  ['Geraetetest verstellt die Kamera', 'Geraet pruefen: misst', '({rush23,level23,hero,yaw,pitch,zoom,', '({rush23,level23,hero,yaw,zoom,'],
  ['Belegung aus der Datei gilt nicht', 'Gamepad umbelegen', 'if(r.map)useMapping20(r.map);', ''],
  ['Doppelte Taste in der Datei bleibt unbemerkt', 'Gamepad umbelegen', 'raws.size!==keys.size||', ''],
  ['Reiter mit Text laesst sich nicht betreten', 'Gamepad im Menue: jedes', 'inside.length&&!seen.length?', 'false?'],
  ['Gehaltener Knopf waehlt nach dem Oeffnen', 'Gamepad im Menue: waehlen', 'nav21.down=now;nav21.id=pad.index', 'nav21.down=null;nav21.id=pad.index'],
  ['Kleinere Aufloesung bleibt, auch wenn sie nichts bringt', 'Automatische Aufloesung', 'if(avg<=t.avg*.88||t.late>.12&&late<=t.late*.5&&avg<=t.avg){ref=0;return null}', 'if(true){ref=0;return null}'],
  ['CPU-Ansicht wird nie gegengeprueft', 'Automatische Aufloesung', 'if(now.soft&&now.cpu&&glWait&&!--glWait)', 'if(false)'],
  ['Feste Aufloesung wird veraendert', 'Automatische Aufloesung', 'soft:autoSlow,res:automatic,', 'soft:autoSlow,res:true,'],
  ['Eigener Schritt beendet das Weiterlaufen nicht', 'Laufen ohne Dauerdruck', 'if(own){if(walk22.armed)stopWalk22();return drive22}', 'if(own)return drive22;'],
  ['Losgelassenes Steuerfeld rastet nicht ein', 'Laufen ohne Dauerdruck', 'if(go)startWalk22(go,true)', ''],
  ['Alte Belegung von B wird verdraengt', 'Laufen ohne Dauerdruck', "make22(keyOf18,'b');", ''],
  ['Vertauschte Sticks fehlen im Spielstand', 'Gamepad im Menue: waehlen', ',pads,...swapped21&&{sticks:true},', ',pads,'],
  ['Tastenfelder am Anfang leer', 'Tasten umbelegen', '// Fill in the key caps once at start; until then the list showed empty ones.\nshowKeys18();', ''],
  ['Punkte ohne Rolle fuer Vorlesehilfen', 'axe-core', "dots.setAttribute('role','img');", ''],
  ['Hoher Kontrast ohne Kennzeichen', 'Hoher Kontrast', '@media(forced-colors:active){button[', '@media(forced-colors:active){x['],
  ['Grafikspeicher nach Verlust nicht neu gefuellt', 'Grafik weg', "'webglcontextlost',()=>{indexBuffer=foxBuffer=null;", "'webglcontextlost',()=>{"],
  ['Knoepfe brechen lange Woerter nicht um', 'Bedienung passt', 'button,#apPicture,summary{overflow-wrap:anywhere;-webkit-hyphens:auto;hyphens:auto}', ''],
  ['Hoechsttempo schon weit innen am Steuerfeld', 'Sprint:', 'const pace23=a=>a<=.74?JOG23*a/.74:', 'const pace23=a=>a>.5?top25():a<=.74?JOG23*a/.74:'],
  ['Sprint so langsam wie in R24', 'Sprint:', 'top:10.6+.35*speed,', 'top:8.5+.35*speed,'],
  ['Steuerfeld so klein wie frueher', 'Sprint:', '#apHud.touch{--pad:clamp(128px,min(42vw,24dvh),176px);', '#apHud.touch{--pad:clamp(76px,min(42vw,12dvh),97px);'],
  ['Kurz gedrueckt springt gleich hoch', 'Umwelt', 'if(hero.air&&hero.vy>4.3&&!hero.trunk&&!assisted&&!climb)hero.vy=4.3', 'if(false)hero.vy=4.3'],
  ['Kein Hochziehen an der Kante', 'Umwelt', 'if(w&&want>.5){', 'if(false){'],
  ['Im Sprint kein Sprung ueber Niedriges', 'Umwelt', 'if(y-hero.y>1.2||y-hero.y<.2)return;', 'return;'],
  ['Katze greift immer nach dem ersten Baum', 'Klettern: ', '{d=score;best=t}', '{best??=t}'],
  ['Ast traegt nicht', 'Klettern: ', 'tops23.push(top);climbs23.push({', 'climbs23.push({'],
  ['Katze klettert kopfueber', 'Klettern: ', 'sp=Math.sin(1.18*(p.up||0));', 'sp=-Math.sin(1.18*(p.up||0));'],
  ['Busch schuetzt nicht', 'Hunde: sie jagen', 'const bush23in=()=>cover23?.kind===\'busch\',', 'const bush23in=()=>false,'],
  ['Zahme Hunde jagen', 'Hunde: sie jagen', 'const tame=dogMode23===\'zahm\';', 'const tame=false;'],
  ['Hunde wieder zu schwer', 'Hunde: Spezial', 'wach:{burst:15,', 'wach:{burst:18,'],
  ['Hunde keine Gefahr mehr', 'Hunde: Spezial', 'wach:{burst:15,', 'wach:{burst:8.7,'],
  ['Hund dreht auch im Ansprint auf der Stelle', 'Hunde: Spezial', 'GRIP24=11,', 'GRIP24=1e3,'],
  ['Fuchs klettert ohne Schwung', 'Klettern: ', 'if(fox&&k.run<.5){slip24();return}', 'if(fox)k.run=Math.max(3,k.run);'],
  ['Fuchs bleibt am Stamm waagrecht', 'Klettern: ', 'if(!isCat&&fp.up>0)upright24(fp,o);', ''],
  ['Griff oberhalb des Asts faellt in einem Bild', 'Klettern und springen', 'Math.max(t.y-.55,hero.y-6*dt)', 't.y-.55'],
  ['Katze gleitet aufrecht zur Leiter', 'Klettern und springen', 'climb.up=tau>.2?1:0;', 'climb.up=1;'],
  ['Sprung hangaufwaerts sinkt ein', 'Klettern und springen', 'if(p.y<y)p.y=y}', '}'],
  ['Hinweis nennt am Telefon eine Taste', 'Klettern und springen', "return hud.classList.contains('touch')?'«'+button+'»':hint18(action)", 'return hint18(action)'],
  ['Staub trotz reduzierter Bewegung', 'Staub', 'if(calm23.matches)return;const col', 'const col'],
  ['Falter bleiben nach dem Versteck beim Tier', 'Schmetterlinge', 'if((settle23+=dt)>.7){', 'if((settle23+=dt)>1e9){'],
  ['Beschaedigtes Falterbuch wird geladen', 'Schmetterlinge', '!n.falter.every(v=>Number.isInteger(v)&&v>=0&&v<=9999)||', ''],
  ['Boden rechnet wieder mit dem Sinus', 'Himmel und Boden', 'sin(z/95.);}\nfloat hash(vec2 p){', 'sin(z/95.);}\nfloat hash(vec2 p){p=fract(sin(p));'],
  ['Katzenschwanz bleibt geperlt', 'Himmel und Boden', 'v[i*3+c]+=q.off[c]*(k-1)', 'v[i*3+c]+=0'],
  ['Am Steilhang haengen alle Pfoten mit der einen', 'Pfoten an seltenen Orten \\(katze\\)', 'const more=Math.min(Math.min(top,.022)-mins[i]-.001,.029-raw[i]);', 'const more=Math.min(top,.022)-mins[i]-.001;', 'browser',
    // Seit R38 neigt sich der Rumpf vor der Landung, diese Stelle wird sonst nicht erreicht. Ohne die Neigung arbeitet sie wieder.
    ['const approaching=gap<1.35&&', 'const approaching=false&&gap<1.35&&']],
  ['Schwung bleibt beim Hochziehen', 'Umwelt', 'if(p.speed<.5*want){p.mx*=k;p.mz*=k}', ''],
  ['An der Kante rutscht es seitlich weg', 'Umwelt', 'if(edge25(p,dx/far,dz/far))break;', ''],
  ['Oben kein Halt nach dem Loslassen', 'Umwelt', '(p.top?130:38)', '38'],
  ['Sprint wieder im Trab', 'Sprint sieht', 'run:[.05,.95,.5,.4],rock:.085,', 'run:[0,.5,.5,0],rock:.085,'],
  ['Wind trotz reduzierter Bewegung', 'Sprint sieht', 'on=!calm23.matches&&v>9.2', 'on=v>9.2'],
  ['Talent ohne Wirkung', 'Talente: gleich', 'jump:5.8+.2*spring,', 'jump:7.2,'],
  ['Menue nennt ein anderes Tempo als das Spiel', 'Talente: gleich', "num25(3.6*m.top)", "num25(3.5*m.top)"],
  ['Mehr Punkte verteilen als verdient', 'Talente: gleich', 'if(d>0?free25(i)<1||level25(i,k)>=TOP25', 'if(d>0?level25(i,k)>=TOP25'],
  ['Spielstand mit erschummelten Punkten', 'Talente: Punkte', 'l.reduce((a,b)=>a+b,0)<=most)', 'l.reduce((a,b)=>a+b,0)<=999)'],
  ['Talente fehlen nach dem Laden', 'Talente: Punkte', 'set25(r.talente,r.flucht)', 'set25()'],
  ['Haken ohne Pause', 'Spezialfaehigkeiten', 'rest25[+isCat]=clock+me25().wait;', 'rest25[+isCat]=0;'],
  ['Doppelsprung ohne Talent', 'Spezialfaehigkeiten', "has25('doppel')", 'isCat'],
  ['Letztes Herz ist nie verloren', 'Spezialfaehigkeiten', "has25('neun')&&nine25<=clock", 'isCat'],
  ['Punktzahl macht den Menueknopf breiter', 'Bedienung passt', 'top:-5px;right:0;', 'top:-5px;right:-5px;'],
  ['Namen der Spezialfaehigkeiten zerfallen', 'Bedienung passt', '#gaben25 li{padding:9px 12px;border-radius:12px;background:#143b39;border-left:5px solid #6b8f86;display:flex;flex-wrap:wrap;', '#gaben25 li{padding:9px 12px;border-radius:12px;background:#143b39;border-left:5px solid #6b8f86;display:flex;'],
  ['R28: Dauerlauf bleibt nach Trennung','Padwechsel und Loslassen','if(walk22?.fromPad)stopWalk22();','','r28'],
  ['R28: Gleicher Anschluss übernimmt gehaltenen Knopf','Padwechsel und Loslassen','if(slot28&&e.gamepad?.index===slot28.index)detach28()','if(false)detach28()','r28'],
  ['R28: Kurzes Fenster ersetzt den Gesamtwert','Langer Lauf','over50:b[4]+b[5]+b[6]','over50:0','r28'],
  ['R28: Zusammenhang über die Pause hinweg','Pausengrenze','long28.streak=0;armedLook32=false;','armedLook32=false;','r28'],
  ['R28: Belegung bleibt beim Trennen scharf','Neutrale Sticks','if(waiting20!==null){waiting20=null;armed20=false;', 'if(false){waiting20=null;armed20=false;','r28'],
  ['R28: Ein Schritt zu wenig am Sekundenrand','Spieluhr','return us*60','return Math.max(0,us*60-1)','r28'],
  ['R29: Gehaltener Stick verschiebt den Fokus','Menue wartet','if(nav21.down===null&&(pad.buttons.some','if(false&&(pad.buttons.some','r29'],
  ['R29: Maustaste bleibt unten','Verlorene linke',"if(e.pointerType==='mouse'&&!(e.buttons&1))",'if(false)','r29'],
  ['R29: Talentvorschau verwechselt die Tiere','Vorsprung fuer','headStart29(able25[1])','headStart29(able25[0])','r29'],
  ['R29: Gleichheit am Grenzwert zaehlt mit','Zeitanteil','if(ms>34)over34++','if(ms>=34)over34++','r29'],
  ['R30: Bereits verwendete Kontakt-ID wird erneut verwendet','Drei Kontakte','p.active&&!p.owns(e.pointerId)','p.active','r30'],
  ['R30: Abbruch des dritten Kontakts als Erfolg','Drei Kontakte',"if(e.type!=='pointerup'){stopTest17('abort');return}","if(false){stopTest17('abort');return}",'r30'],
  ['R30: Freigabe vor dem dritten Loslassen','Drei Kontakte','if(thirdId30===null&&testPads17.every','if(testPads17.every','r30'],
  ['R31: Sprintkamera wirkt in die Messung','Pruefszene ohne Marker','rush23=0;S.time=0;','S.time=0;','r31'],
  ['R31: Markierung im Messbild','Pruefszene ohne Marker','j=photo||check20?null:target()','j=photo?null:target()','r31'],
  ['R31: Tiere im Messbild','Pruefszene ohne Marker','if(!check20)o=beasts23(o)','o=beasts23(o)','r31'],
  ['R32: Abbruch dreht Kamera','Blickschritte','released&&el.id===\'apCam\'&&stepLook32','el.id===\'apCam\'&&stepLook32','r32'],
  ['R32: Stick wiederholt Drehen','Blickschritte','strength>=.55&&armedLook32','strength>=.55','r32'],
  ['R32: Pfote dreht mit','Sohlenpunkte','release37(f,p.h,lead,!p.air&&!landing&&!level);','void 0;','r32'],
  ['R32: Unterschenkel zieht Sohle mit','Sohlenpunkte','soleWeights32(cat);','void 0;','r32'],
  ['R33: falscher Radius am Hang','Digi Cat an Hang','g===GAIT18?.055**2:.01','.01','r33'],
  ['R33: Stufenkante in der Luft ignoriert','Digi Cat an Hang','contactReport.raw.some(y=>y<-.0001)','false','r33'],
  ['R33: Vorschau verschweigt Abbruch','Digi Cat an Hang',"+'°':'Stopp'","+'°':'Weiter'",'r33'],
  ['R34: Folgetakt der Landung vergessen','Stufenabstieg und vertikale Blickgrenze','foot.catch34&&landed','false','r34'],
  ['R34: Bodenreserve im Flug fehlt','Stufenabstieg und vertikale Blickgrenze','.00035+room34-y','.00035-y','r34'],
  ['R34: Vollwinkel am Anschlag','Stufenabstieg und vertikale Blickgrenze',"el.id==='apCam'?pitch:null",'null','r34'],
  ['R40: Neue Grösse in der Pause löscht das Bild','Neue Fenstergrösse in der Pause','return !stale40()','return true','r40'],
  ['R40: Zeit läuft beim Nachzeichnen','Neue Fenstergrösse in der Pause','if(photo||still40)return 0;','if(photo)return 0;','r40'],
  ['R40: Kamera behält die Lage des anderen Formats','Neue Fenstergrösse in der Pause','still40=false;restore40();','still40=false;','r40'],
  ['R40: Bild bleibt nach verlorener Grafik in der Pause leer','Grafik in der Pause verloren','if(!lost)c.empty40=true;','','r40'],
  ['R39: Bildgrösse wechselt nach dem Zeichnen','Automatische Auflösung zeigt nie ein leeres Bild','t.changes++;resize39=true}','t.changes++;resize()}','r39'],
  ['R38: Neigung bergauf erst beim Fallen','Landung bergauf und Pfoten im Flug','const approaching=gap<1.35&&','const approaching=false&&gap<1.35&&','r38'],
  ['R38: Hub im Flug fest begrenzt','Landung bergauf und Pfoten im Flug','Math.min(.4,.22*sc,','Math.min(.2,','r38'],
  ['R38: Fenster ohne Verzögerung','Freier Schritt am Hang und beim Wiederanlaufen','const slack=.108*ease38','const slack=0*ease38','r38'],
  ['R38: Kein Einrollen','Freier Schritt am Hang und beim Wiederanlaufen','const limit=.006+.284*ease38((f.u-.024)/.145);','const limit=.29;','r38'],
  ['R38: Neustart springt','Freier Schritt am Hang und beim Wiederanlaufen','&&f.u===f.prevU38&&!f.paused38','&&false','r38'],
  ['R37: Ausdrehen fehlt','Sohlenrand beim Drehen und nach Flug','if(enabled&&!f.stance&&!f.catch34&&last!==undefined&&f.u<.36)','if(false)','r37'],
  ['R37: Schwungreserve fehlt','Sohlenrand beim Drehen und nach Flug','Math.max(travel+angular,approach)/.034','travel/.065','r37'],
  ['R37: Drehen in der Luft','Sohlenrand beim Drehen und nach Flug','lead,!p.air&&!landing&&!level','lead,!landing&&!level','r37'],
  ['R37: Fremde Messung','Sohlenrand beim Drehen und nach Flug','if(after[i]===(before?.[i]??0))','if(true)','r37'],
  ['R36: Schritthöhe ohne Weg und Restphase','Bodenfreiheit beim Auslaufen und an Stufen','const room=swing36(p,i);','const room=clearance35(p,i);','r36'],
  ['R36: Restschritt fällt aus','Bodenfreiheit beim Auslaufen und an Stufen','||contactReport.stance.includes(false)','||false','r36'],
  ['R36: Hub am Hang zu kurz','Bodenfreiheit beim Auslaufen und an Stufen','clamp(aim-y,0,.32)','clamp(aim-y,0,.2)','r36'],
  ['R35: Hilfsfläche als Boden','Pfotenwechsel und reduziertes Blickfeld','const guard=!p.trailSupport;','const guard=true;','r35'],
  ['R35: Stufenkorrektur fehlt','Pfotenwechsel und reduziertes Blickfeld','const edge35=swingPass===2','const edge35=swingPass===5','r35'],
  ['R35: Transfer gesperrt','Pfotenwechsel und reduziertes Blickfeld','n<2||!pick','n<5||!pick','r35'],
  ['R35: Drehreserve ignoriert','Pfotenwechsel und reduziertes Blickfeld','Math.max(0,reserve)+.033','Math.max(0,reserve)+.15','r35'],
  ['R35: Steuerring bleibt eingeblendet','Pfotenwechsel und reduziertes Blickfeld',"'quiet35',e.target.value==='touch'","'quiet35',false",'r35']
];

// AARE_TEIL=1/2 nimmt jeden zweiten Fehler, 2/2 die uebrigen: so laufen auf GitHub zwei Rechner nebeneinander.
const [teil, teile] = (process.env.AARE_TEIL || '1/1').split('/').map(Number); if (!(Number.isSafeInteger(teil) && Number.isSafeInteger(teile) && teil >= 1 && teil <= teile)) throw Error('AARE_TEIL: zum Beispiel 1/2');
const wort = (process.argv[2] || '').toLowerCase(), wahl = FEHLER.filter((f, i) => i % teile === teil - 1 && f[0].toLowerCase().includes(wort));
if (!wahl.length) throw Error('Kein Fehler heisst so.');
const spiel = readFileSync(join(ROOT, GAME), 'utf8');
// Zuerst alle Stellen suchen: eine verschobene soll nicht erst nach Minuten auffallen.
const weg = FEHLER.filter(([, , stelle, , , dazu]) => [stelle, ...dazu ? [dazu[0]] : []].some(s => spiel.split(s).length !== 2)).map(([name]) => name);
if (weg.length) throw Error('Stelle nicht genau einmal im Spiel: ' + weg.join(', '));
console.log('Basis',GAME,createHash('sha256').update(spiel).digest('hex'),'Auswahl',wahl.length,'von',FEHLER.length);
if(process.env.AARE_LISTE==='1'){for(const f of wahl)console.log(FEHLER.indexOf(f)+1,f[0],f[1]);process.exit(0)}
const ordner = mkdtempSync(join(tmpdir(), 'aare-'));
let offen = 0;
function laufen([name, zeuge, stelle, ersatz, suite='browser', dazu], nr) {
  let html = spiel.replace(stelle, () => ersatz); if (dazu) html = html.replace(dazu[0], () => dazu[1]);
  for (const tag of ['script', 'style']) html = html.replace(new RegExp(`${tag}-src '[^;]*'`), `${tag}-src ${inline(html, tag).join(' ')}`);
  const datei = join(ordner, nr + '.html'); writeFileSync(datei, html);
  return new Promise(fertig => {
    const kind = spawn(process.execPath, ['--test', '--test-reporter=tap', '--test-name-pattern=^' + zeuge, 'tests/'+suite+'.test.mjs'], {cwd: ROOT, env: {...process.env, AARE_FILE: datei}}); let aus = '';
    kind.stdout.on('data', d => { aus += d; }); kind.stderr.on('data', d => { aus += d; });
    kind.on('close', (status,signal) => {
      const text=wertung(aus,zeuge,status,signal),rot=text==='gefunden ';
      if (!rot) { offen++; console.log(aus.split('\n').filter(z => /error|not ok|code:/.test(z)).slice(0, 4).join('\n')); }
      console.log(`${text}  ${name}  (${zeuge.replace(/\\/g, '')})`); fertig();
    });
  });
}
try {
  const reihe = wahl.map(f => [f, FEHLER.indexOf(f)]), zahl = Number(process.env.AARE_PARALLEL ?? Math.max(1, availableParallelism() >> 1));
  if(!Number.isSafeInteger(zahl)||zahl<1)throw Error('AARE_PARALLEL muss positiv und ganzzahlig sein');
  await Promise.all(Array.from({length: Math.min(zahl,wahl.length)}, async () => { for (let q; (q = reihe.shift());) await laufen(...q); }));
} finally { rmSync(ordner, {recursive: true, force: true}); }
console.log(offen ? `FEHLER   ${offen} von ${wahl.length} eingebauten Fehlern nicht gefunden` : `ok       alle ${wahl.length} eingebauten Fehler gefunden`);
process.exitCode = offen ? 1 : 0;
