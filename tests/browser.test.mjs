// Browsertest an der echten Spieldatei:  node --test tests/browser.test.mjs   (braucht das Paket "playwright")
// AARE_BROWSER=firefox oder webkit waehlt einen anderen Browser. Ohne WebGL prueft der Lauf dort den Rueckfall auf die CPU.
// Laeuft mit Software-Rendering und ersetzt keinen Test auf echten Geraeten.
import test, {after, before} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {BROWSER, FILE, flucht, gang, gelaende, hang, sicht, starten, vorbereiten} from './messen.mjs';

let playwright; try { playwright = createRequire(import.meta.url)('playwright'); } catch { /* unten gemeldet */ }
if (!playwright && process.env.CI) throw Error('playwright fehlt');
let axe; try { axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8'); } catch { /* unten gemeldet */ }
if (!axe && process.env.CI) throw Error('axe-core fehlt');
const opt = {skip: playwright ? false : 'playwright nicht installiert', timeout: 240_000};
let browser, webgl = true;
before(async () => {
  if (!playwright) return;
  browser = await starten(playwright); const page = await browser.newPage();
  webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl')); await page.close();
  console.log(`${BROWSER} ${browser.version()}, WebGL ${webgl ? 'vorhanden' : 'fehlt'}`);
  // In Chromium ist WebGL Pflicht, sonst wuerden die Grafikmodi still ungeprueft bleiben.
  assert.ok(webgl || BROWSER !== 'chromium', 'Chromium ohne WebGL');
});
after(() => browser?.close());

// Playwright schaut sonst je Animationsbild nach. Die haelt der Test an, dann bliebe es beim ersten Blick.
const warte = (page, f) => page.waitForFunction(f, null, {polling: 40});
// Mit eigener Grenze, damit ein Ausbleiben als Befund erscheint und nicht als Zeitueberschreitung.
const erholt = page => page.evaluate(async () => { for (let k = 0; k < 500; k++) { frame(); if (!probe().glLost) return true; await new Promise(r => setTimeout(r, 40)); } return false; });
const modi = () => webgl ? ['light', 'full', 'cpu'] : ['cpu'];
async function open(opts = {}) {
  const context = await browser.newContext({viewport: {width: 640, height: 400}, hasTouch: true, ...opts}), page = await context.newPage(), problems = [];
  page.setDefaultTimeout(180_000);
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) problems.push('Netz: ' + r.url()); });
  await page.addInitScript(vorbereiten);
  await page.goto(FILE);
  return {page, problems, close: () => context.close()};
}

test('Spiel startet, zeichnet mit WebGL und auf der CPU, ohne Fehler und ohne Netz', opt, async () => {
  const {page, problems, close} = await open();
  assert.equal(await page.evaluate(() => typeof qa === 'object' && typeof tick === 'function' && document.querySelector('#apProblem').hidden), true, 'Start');
  for (const mode of modi()) {
    const got = await page.evaluate(m => {
      const el = document.querySelector('#apRenderer'); el.value = m; el.dispatchEvent(new Event('change'));
      frame(); frame(); return [probe().renderer, probe().frame > 0, probe().glLost, document.querySelector('#apProblem').hidden];
    }, mode);
    assert.deepEqual(got, [mode, true, false, true], mode);
  }
  assert.deepEqual(problems, []); await close();
});

test('Tastatur: laufen, Tier wechseln, Karte und Pause', opt, async () => {
  const {page, problems, close} = await open();
  const state = () => page.evaluate(() => { const p = probe(); return {x: p.hero.x, z: p.hero.z, cat: p.isCat, dlg: p.dlg}; });
  const run = n => page.evaluate(n => qa.run(n), n);
  await page.evaluate(() => frame());
  const a = await state(); assert.equal(a.cat, false); assert.equal(a.dlg, false);
  await page.keyboard.down('w'); await run(45); await page.keyboard.up('w'); await run(30);
  const b = await state(); assert.ok(Math.hypot(b.x - a.x, b.z - a.z) > .5, 'Fuchs bewegt sich');
  await page.keyboard.press('x'); assert.equal((await state()).cat, true, 'Digi Cat');
  await page.keyboard.press('m'); assert.equal((await state()).dlg, true, 'Karte offen');
  await page.keyboard.press('Escape'); assert.equal((await state()).dlg, false, 'Karte zu');
  await page.keyboard.press('p'); assert.equal((await state()).dlg, true, 'Pause');
  assert.deepEqual(problems, []); await close();
});

test('Alle acht Orte der Flusskarte sind untereinander verbunden', opt, async () => {
  const {page, problems, close} = await open();
  const [orte, ohne] = await page.evaluate(() => {
    const q = qa.world13().places;
    return [q.length, q.flatMap(a => q.filter(b => a !== b && !qa.pathTo(a, b).length).map(b => `${a.id}-${b.id}`))];
  });
  assert.equal(orte, 8); assert.deepEqual(ohne, []); assert.deepEqual(problems, []); await close();
});

for (const tier of ['katze', 'fuchs']) test(`Pfoten am Boden (${tier}): tragende liegen fest und satt auf, freie schleifen nicht`, opt, async () => {
  const {page, problems, close} = await open();
  for (const [art, mindestens] of [['wenden', 1.2], ['halten', 1.8], ['springen', .3]]) {
    const m = await page.evaluate(gang, {art, von: 200, bis: 209, tier}), text = art + ' ' + JSON.stringify(m), amBoden = m.tragendePfoten.reduce((a, b) => a + b, 0);
    assert.ok(m.kontakt.maxMm < 12, text); assert.ok(m.spaltMm[0] > -12 && m.spaltMm[4] < 15, text);
    // Ohne diese Schranken liesse sich die Messung durch dauerndes Anheben bestehen.
    assert.ok(m.kontakt.paare > m.takte * mindestens, text); assert.ok(m.tragendePfoten[0] < amBoden * .09 && m.laengsteLuftphase <= 7, text);
    assert.ok(m.nah.ueber100mm < m.nah.paare * .005, text); assert.ok(m.ruckMm[2] < 25, text);
    // Landen: im ersten Takt am Boden bleibt die Pfote, wo sie aufkam. Schon davor bremst sie gegen den Boden ab.
    if (art === 'springen') { assert.ok(m.landung.paare > 3, text); assert.equal(m.landung.ueber10mm, 0, text); assert.ok(m.anflugMm[0] < 55, text); }
    if (tier === 'katze') assert.ok(m.ueberstreckt < m.standbeine * .005 && m.laengstesBein < .5, text);
  }
  assert.deepEqual(problems, []); await close();
});

test('Quer am Hang neigt sich der Rumpf mit, die talseitigen Pfoten bleiben am Boden', opt, async () => {
  const {page, problems, close} = await open();
  for (const m of await page.evaluate(hang, {})) {
    const text = JSON.stringify(m); assert.ok(m.stellen >= 4 && m.paare > 100, text);
    if (m.bis <= 5) assert.ok(Math.abs(m.neigung) < 3, text); else assert.ok(m.neigung > (m.von >= 25 ? 12 : 5) && m.neigung < 25, text);
    if (m.tier === 'katze') assert.ok(m.talMm < (m.von >= 25 ? 60 : 12), text);
  }
  assert.deepEqual(problems, []); await close();
});

// Folge 911 laeuft ueber eine Boeschung am Feldrand, an der sich der Rumpf stark neigt und die Huefte weit vom Boden wegfuehrt.
test('An der steilen Boeschung reichen die Beine beider Tiere bis zum Boden', opt, async () => {
  const {page, problems, close} = await open();
  for (const tier of ['katze', 'fuchs']) {
    const m = await page.evaluate(gang, {art: 'wenden', von: 911, bis: 912, tier}), text = tier + ' ' + JSON.stringify(m);
    // Im Galopp der Katze steht eine Pfote kuerzer als bis R24 im Trab: 140 statt gut 150 Paare in 150 Takten.
    assert.ok(m.kontakt.paare > 120, text); assert.ok(m.spaltMm[0] > -25 && m.spaltMm[4] < 15, text);
  }
  assert.deepEqual(problems, []); await close();
});

// Sechs feste Felder sind zu wenig: am Steilhang und an Stufen hing bis R20 jede achte Katzenpfote daneben, beim Fuchs die meisten.
for (const tier of ['katze', 'fuchs']) test(`Pfoten an zufaelligen Orten (${tier}): auch am Steilhang und an Stufen satt am Boden`, opt, async () => {
  const {page, problems, close} = await open();
  // Die Folgen ab 273 fuehren die Katze an die Stelle, an der eine haengende Pfote die drei anderen mitnaehme.
  for (const [wo, art, von, bis] of [['steil', 'wenden', 100, 106], ['steil', 'halten', 106, 110], ['steil', 'springen', 110, 114], ['stufe', 'wenden', 100, 106], ['stufe', 'halten', 125, 129], ['alle', 'wenden', 100, 106], ...tier === 'katze' ? [['steil', 'halten', 273, 277]] : []]) {
    const m = await page.evaluate(gang, {art, von, bis, tier, wo}), text = art + ' ' + JSON.stringify(m), amBoden = m.tragendePfoten.reduce((a, b) => a + b, 0);
    assert.ok(m.daneben <= m.kontakt.paare * .002 && m.spaltMm[1] > -8 && m.spaltMm[3] < 15, text);
    // Seit R25 rennt die Katze 12 statt 11 m/s: im Sprint schwenkt das Gelenk schneller, die Sohle wandert dabei bis 15 mm in einem Takt von 200 mm.
    assert.ok(m.kontakt.ueber10mm <= m.kontakt.paare * .025 && m.kontakt.maxMm < 18, text); assert.ok(m.kontakt.paare > m.takte * (art === 'halten' ? 1.6 : art === 'wenden' ? 1 : .2), text);
    assert.ok(m.tragendePfoten[0] < amBoden * .1, text); assert.ok(m.ruckMm[2] < 30, text); assert.ok(m.kippGrad[0] < (tier === 'katze' ? 14 : 4), text);
  }
  assert.deepEqual(problems, []); await close();
});

// Seltene Stellen als Zeugen, eigener Test wegen der Laufzeit. 'springen' 153 am Steilhang: eine Pfote haengt dort im Original einen Takt lang
// 97 mm ueber dem Boden (bekannte Grenze, darum genau eine erlaubt) und darf die anderen nicht mitnehmen. 'wenden' 112 bis 116 an Stufen:
// eine zu wenig gehobene Pfote bliebe 8 mm ueber dem Boden (richtig sind 2 mm).
test('Pfoten an seltenen Orten (katze): eine haengende Pfote nimmt die anderen nicht mit, an der Stufe reicht der Hub', opt, async () => {
  const {page, problems, close} = await open();
  for (const [wo, art, von, bis, daneben, grenze] of [['steil', 'springen', 153, 154, 1, 15], ['stufe', 'wenden', 112, 116, 0, 5]]) {
    const m = await page.evaluate(gang, {art, von, bis, tier: 'katze', wo}), text = art + ' ' + JSON.stringify(m);
    assert.ok(m.kontakt.paare > 20, text); assert.ok(m.daneben <= daneben, text); assert.ok(m.spaltMm[1] > -8 && m.spaltMm[3] < grenze, text);
  }
  assert.deepEqual(problems, []); await close();
});

test('Ausruhen: beide Tiere legen sich sanft tiefer, die Pfoten bleiben am Boden', opt, async () => {
  const {page, problems, close} = await open();
  for (const cat of [false, true]) {
    const r = await page.evaluate(cat => {
      if (probe().isCat !== cat) qa.act('x'); const p = qa.world13().places[0]; qa.here(p.x, p.z); qa.run(40);
      const oben = () => { const n = qa.mesh(), ecken = cat ? probe().bytes / 36 : qa.fox.vertexCount; let y = -1e9; for (let i = 0; i < ecken * 9; i += 9) y = Math.max(y, n[i + 1]); return y - probe().hero.y; };
      const steht = oben(); qa.act('r'); let alt = steht, ruck = 0; for (let n = 0; n < 40; n++) { qa.run(1); const y = oben(); ruck = Math.max(ruck, Math.abs(y - alt)); alt = y; }
      const ruht = probe().hero.rest, stand = probe().hero.paws.every(q => q.stance); qa.act('r'); qa.run(40); return {tiefer: steht - alt, ruck, ruht, stand, zurueck: Math.abs(oben() - steht)};
    }, cat), text = (cat ? 'katze ' : 'fuchs ') + JSON.stringify(r);
    assert.ok(r.ruht && r.stand, text); assert.ok(r.tiefer > .05 && r.tiefer < .2, text); assert.ok(r.zurueck < .02, text);
  }
  assert.deepEqual(problems, []); await close();
});

test('Schleichen ist ein Schritt in Lateralsequenz mit zwei bis drei tragenden Pfoten', opt, async () => {
  const {page, problems, close} = await open();
  for (const cat of [false, true]) {
    const r = await page.evaluate(cat => {
      if (probe().isCat !== cat) qa.act('x'); const h = probe().hero, p = qa.world13().places[0]; qa.here(p.x, p.z);
      qa.aim(0); probe().hero.sneak = true; qa.keys.add('w'); qa.run(90); const folge = [], stand = []; let alt = null, zugleich = 0;
      for (let n = 0; n < 100; n++) { qa.run(1); const s = probe().hero.paws.map(q => q.stance); if (alt) { const neu = s.flatMap((v, i) => v && !alt[i] ? [i] : []); folge.push(...neu); if (neu.length > 1) zugleich++; } stand.push(s.filter(Boolean).length); alt = s; }
      qa.keys.clear(); return {folge, zugleich, wenig: Math.min(...stand), schnitt: stand.reduce((a, b) => a + b) / stand.length, v: probe().hero.speed};
    }, cat), text = JSON.stringify(r);
    // Pfoten: 0 vorne links, 1 vorne rechts, 2 hinten links, 3 hinten rechts. Auf jede hintere folgt die vordere derselben Seite.
    // Im Trab landen zwei zugleich; in der Reihe 0, 3, 1, 2 gezaehlt saehe das sonst gleich aus.
    assert.ok(r.folge.length >= 6 && r.zugleich === 0, text); r.folge.slice(1).forEach((q, k) => assert.equal(q, {2: 0, 0: 3, 3: 1, 1: 2}[r.folge[k]], text));
    assert.ok(r.wenig >= 2 && r.schnitt > 2.4, text);
  }
  assert.deepEqual(problems, []); await close();
});

test('Kamera: Auge nie unter der Wiese, Gelaende verdeckt das Tier nicht', opt, async () => {
  const {page, problems, close} = await open();
  const m = await page.evaluate(gelaende, {raster: 60}), text = JSON.stringify(m);
  assert.ok(m.lagen > 3000, text); assert.equal(m.augeUnten, 0, text); assert.ok(m.verdeckt <= m.lagen * .001, text);
  assert.deepEqual(problems, []); await close();
});

test('Garten am Atelierhaus: Hecken und Blumen verdecken den Fuchs nicht', opt, async () => {
  const {page, problems, close} = await open();
  const m = await page.evaluate(sicht, {garten: 300, folge: 1}), text = JSON.stringify(m);
  assert.equal(m.einstellungen, 300, text); assert.ok(m.unterHalb <= 1 && m.blind === 0 && m.sichtbar > .97, text);
  assert.deepEqual(problems, []); await close();
});

test('Kamera: Ballen, Felsen und Holz verdecken das Tier nicht, das Auge steigt ohne Sprung darueber', opt, async () => {
  const {page, problems, close} = await open();
  const m = await page.evaluate(sicht, {dinge: 400, folge: 2}), text = JSON.stringify(m);
  assert.equal(m.einstellungen, 400, text); assert.ok(m.blind === 0 && m.drin === 0 && m.unterHalb <= 6 && m.sichtbar > .94, text);
  // Im Sprint ueber hohe Ballen: der Blickwinkel waechst von Bild zu Bild, statt umzuschlagen, und kehrt danach zurueck.
  const fahrt = await page.evaluate(() => {
    const aus = {laeufe: 0, hoechster: 0, sprung: 0, rest: 0}, grund = probe().pitch; qa.dogMode('keine');
    for (const t of qa.tops.filter(t => t.kind === 'stroh' && t.y - qa.floor(t.x, t.z) > 1.2)) for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + .3, x = t.x + 7 * Math.cos(a), z = t.z + 7 * Math.sin(a); if (!qa.valid(x, z, .1)) continue;
      const w = Math.atan2(t.x - x, z - t.z); qa.keys.clear(); qa.here(x, z); qa.aim(w); probe().hero.h = w; qa.keys.add('w'); qa.keys.add('shift');
      let alt = null, winkel = 0; const bild = () => { qa.run(1); const {ey, tgt} = qa.camera(1 / 60); return Math.atan2(ey[1] - tgt[1], Math.hypot(ey[0] - tgt[0], ey[2] - tgt[2])); };
      for (let i = 0; i < 110; i++) { winkel = bild(); if (i > 10) { aus.sprung = Math.max(aus.sprung, Math.abs(winkel - alt)); aus.hoechster = Math.max(aus.hoechster, winkel); } alt = winkel; }
      aus.laeufe++;
    }
    qa.keys.clear(); qa.here(-117, 150); for (let i = 0; i < 90; i++) { qa.run(1); qa.camera(1 / 60); } aus.rest = Math.abs(qa.camera(1 / 60).ey[1] - qa.camera(0).ey[1]); aus.grund = grund; return aus;
  });
  const t2 = JSON.stringify(fahrt);
  assert.ok(fahrt.laeufe > 10 && fahrt.hoechster > fahrt.grund + .3 && fahrt.sprung < .12 && fahrt.rest < .02, t2);
  assert.deepEqual(problems, []); await close();
});

test('Hochsitz: Katze aus jeder Richtung sichtbar, Kamera ohne Sprung, alle Grafikmodi', opt, async () => {
  const {page, problems, close} = await open();
  const orte = await page.evaluate(sicht, {blicke: 12, neigungen: [.06, .215, .9], stufen: '14'});
  assert.equal(orte.length, 3);
  for (const o of orte) { assert.ok(o.oben, JSON.stringify(o)); assert.equal(o.unterHalb, 0, JSON.stringify(o)); assert.ok(o.sichtbar > .8 && o.kleinsterAbstand > 2.5, JSON.stringify(o)); }
  // Weg des Auges gegen das Tier und Drehung der Blickachse je Takt, dazu wie abrupt die Drehung einsetzt.
  const fahrt = await page.evaluate(() => {
    const max = {weg: 0, drehung: 0, ruck: 0};
    for (const j of qa.jobs.filter(q => q.cat)) for (const yaw of [0, 1.57, 2.4, 3.14, -1.57]) for (const weg of ['e', ' ']) {
      qa.here(j.x, j.z); qa.aim(yaw); let alt = null, war = 0;
      const lauf = n => { for (let i = 0; i < n; i++) {
        qa.run(1); const c = qa.camera(1 / 60), e = c.ey.map((v, k) => v - c.tgt[k]), l = Math.hypot(...e), u = e.map(v => v / l);
        if (alt) { const w = 2 * Math.asin(Math.min(1, Math.hypot(...u.map((v, k) => v - alt.u[k])) / 2)); max.weg = Math.max(max.weg, Math.hypot(...e.map((v, k) => v - alt.e[k]))); max.drehung = Math.max(max.drehung, w); max.ruck = Math.max(max.ruck, Math.abs(w - war)); war = w; }
        alt = {e, u};
      } };
      lauf(90); alt = null; war = 0; lauf(10); qa.act('e'); lauf(180); qa.act(weg); lauf(180);
    }
    return max;
  });
  assert.ok(fahrt.weg < 1 && fahrt.drehung < .2 && fahrt.ruck < .15, 'Kamerafahrt je Takt (m, rad, rad) ' + JSON.stringify(fahrt));
  for (const mode of modi()) assert.equal(await page.evaluate(m => {
    const el = document.querySelector('#apRenderer'); el.value = m; el.dispatchEvent(new Event('change'));
    const j = qa.jobs.find(q => q.cat); qa.here(j.x, j.z); qa.aim(2); qa.act('e'); qa.run(130); for (let i = 0; i < 8; i++) frame(); return probe().renderer;
  }, mode), mode);
  assert.deepEqual(problems, []); await close();
});

test('Tasten umbelegen, tauschen und zuruecksetzen', opt, async () => {
  const {page, problems, close} = await open();
  const klick = s => page.evaluate(s => document.querySelector(s).click(), s), lage = () => page.evaluate(() => { const p = probe(); return {x: p.hero.x, z: p.hero.z, air: p.air, cat: p.isCat, dlg: p.dlg}; });
  const run = n => page.evaluate(n => qa.run(n), n), hinweis = () => page.textContent('#keyNote18');
  await page.keyboard.press('p'); await klick('#tab1');
  const kappen = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#keys18 [data-key]')].map(b => [b.dataset.key, b.querySelector('kbd').textContent])));
  const anfang = await kappen(); assert.deepEqual([anfang.w, anfang.space, anfang.shift, anfang.arrowup], ['W', 'Leertaste', '⇧', '↑'], 'Tasten stehen schon vor dem ersten Umbelegen da');
  assert.ok(Object.keys(anfang).length === 22 && anfang.b === 'B' && Object.values(anfang).every(Boolean), 'jede Aktion zeigt ihre Taste');
  await klick('[data-key=space]');
  await page.keyboard.press('1'); assert.match(await hinweis(), /fest vergeben/);
  await page.keyboard.press('j'); assert.match(await hinweis(), /Springen: J/);
  await klick('[data-key=x]'); await page.keyboard.press('e'); assert.match(await hinweis(), /liegt jetzt auf X/);
  await klick('[data-key=q]'); await page.keyboard.press('Escape'); assert.equal((await lage()).dlg, true, 'Esc bricht nur die Wahl ab');
  await klick('#apGo'); await run(2);
  await page.keyboard.press(' '); await run(3); assert.equal((await lage()).air, false, 'Leertaste ist frei');
  await page.keyboard.press('j'); await run(3); assert.equal((await lage()).air, true, 'J springt'); await run(90);
  await page.keyboard.press('e'); assert.equal((await lage()).cat, true, 'E wechselt das Tier');
  await page.keyboard.press('p'); await klick('#keysArrows18'); await klick('#apGo');
  const a = await lage(); await page.keyboard.down('ArrowUp'); await run(30); const b = await lage(); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > .5, 'Pfeiltaste laeuft');
  await page.keyboard.down('Meta'); await page.keyboard.up('Meta'); await run(20); const c = await lage(); await run(10); assert.equal((await lage()).z, c.z, 'Cmd loest gehaltene Tasten'); await page.keyboard.up('ArrowUp');
  // Komma wird mit Umschalt zum Strichpunkt; die gewaehlte Taste muss beim Sprinten trotzdem gelten.
  await page.keyboard.press('p'); await klick('#keysReset18'); await klick('[data-key=w]'); await page.keyboard.press('Comma'); await klick('#apGo');
  const k0 = await lage(); await page.keyboard.down('Shift'); await page.keyboard.down('Comma'); await run(20); const k1 = await lage(); assert.ok(Math.hypot(k0.x - k1.x, k0.z - k1.z) > .5, 'Komma laeuft auch mit Umschalt');
  await page.keyboard.up('Shift'); await page.keyboard.up('Comma'); await run(30); const k2 = await lage(); await run(10); assert.equal((await lage()).z, k2.z, 'losgelassen steht das Tier');
  await page.keyboard.press('p'); await klick('#keysReset18'); await klick('#apGo');
  await page.keyboard.press('x'); assert.equal((await lage()).cat, false, 'Standard wieder da');
  assert.deepEqual(problems, []); await close();
});

// Ein Gamepad gibt es im Testbrowser nicht, darum ein nachgestelltes nach der Gamepad-API.
const mitPad = page => page.evaluate(() => {
  window.pad = {mapping: 'standard', index: 0, id: 'Test', axes: [0, 0, 0, 0], buttons: Array.from({length: 17}, () => ({pressed: false, value: 0}))};
  navigator.getGamepads = () => [window.pad];
  window.druck = (i, n = 3) => { if (probe().dlg) frame(); pad.buttons[i].pressed = true; if (probe().dlg) frame(); else qa.run(n); pad.buttons[i].pressed = false; if (probe().dlg) frame(); else qa.run(1); };
});
test('Gamepad umbelegen; Tasten und Knoepfe reisen im Spielstand mit, alte Staende laden weiter', opt, async () => {
  const {page, problems, close} = await open(); await mitPad(page);
  const klick = s => page.evaluate(s => document.querySelector(s).click(), s), druck = i => page.evaluate(i => druck(i), i), run = n => page.evaluate(n => qa.run(n), n);
  const lage = () => page.evaluate(() => { const p = probe(); return {x: p.hero.x, z: p.hero.z, air: p.air, cat: p.isCat, dlg: p.dlg, stage: p.stage}; }), hinweis = () => page.textContent('#padNote20');
  const auf = async () => { await page.evaluate(() => { if (!probe().dlg) qa.act('p'); document.querySelector('#tab1').click(); frame(); }); };
  await run(3); await druck(0); assert.equal((await lage()).air, true, 'A springt'); await run(90);
  await druck(8); assert.equal((await lage()).cat, true, 'Select wechselt'); await druck(8);
  await auf(); await klick('[data-pad="e"]'); await druck(9); assert.match(await hinweis(), /fest vergeben/); assert.equal((await lage()).dlg, true, 'Start schliesst waehrend der Wahl nicht');
  await druck(7); assert.match(await hinweis(), /Spur · Klettern: RT/);
  await klick('[data-pad=" "]'); await druck(8); assert.match(await hinweis(), /Springen: Select · Tier wechseln liegt jetzt auf A/);
  await klick('[data-pad="m"]'); await druck(4); assert.match(await hinweis(), /Karte: LB · Schleichen hat jetzt keinen Knopf/);
  await klick('[data-pad="shift"]'); await page.keyboard.press('Escape'); assert.equal((await lage()).dlg, true, 'Esc bricht nur die Wahl ab');
  await klick('[data-key="f"]'); await page.keyboard.press('Comma');
  await druck(9); assert.equal((await lage()).dlg, false, 'Start schliesst'); await run(3);
  const pruefe = async () => {
    await run(3); await druck(0); assert.equal((await lage()).cat, true, 'A wechselt jetzt'); await druck(0); assert.equal((await lage()).cat, false);
    await druck(8); assert.equal((await lage()).air, true, 'Select springt'); await run(90);
    await druck(4); assert.equal(await page.evaluate(() => document.querySelector('#apDialog').classList.contains('mapOpen')), true, 'LB oeffnet die Karte'); await page.evaluate(() => { document.querySelector('#apGo').click(); });
  };
  await pruefe();
  // Datei wie beim Sichern, danach alles zuruecksetzen und ueber die Oberflaeche wieder laden.
  const stand = await page.evaluate(async () => { const b = qa.save13(); return {rev: b.revision, text: await qa.encode8(b)}; }); assert.equal(stand.rev, 4); assert.ok(stand.text.length < 2048);
  const lade = async text => {
    await page.evaluate(() => { if (!probe().dlg) qa.act('p'); document.querySelector('#tab3').click(); });
    await page.setInputFiles('#apFile', {name: 'stand.json', mimeType: 'application/json', buffer: Buffer.from(text)});
    await warte(page, () => document.querySelector('#apStatus').textContent); return page.textContent('#apStatus');
  };
  await auf(); await klick('#padsReset20'); await klick('#keysReset18'); assert.equal(await page.evaluate(() => qa.mapping20()), null, 'Standard');
  const einfach = await page.evaluate(async () => { const b = qa.save13(); return {rev: b.revision, text: await qa.encode8(b)}; }); assert.equal(einfach.rev, 3, 'ohne eigene Belegung bleibt das Format von R19');
  assert.match(await lade(stand.text), /eigene Belegung/); await klick('#apLoad'); await pruefe();
  assert.equal(await page.evaluate(() => document.querySelector('[data-key="f"] kbd').textContent), ',');
  // Ein Stand ohne Belegung laesst die eigene stehen; der aelteste Typ (Revision 1 und 2) laedt weiter.
  assert.doesNotMatch(await lade(einfach.text), /eigene Belegung/); await klick('#apLoad'); assert.notEqual(await page.evaluate(() => qa.mapping20()), null);
  assert.match(await lade(await page.evaluate(() => qa.encode8(qa.body8(3, 5, 'cat')))), /3 von 6 Zeichen/);
  // Fremde Belegungen: richtige Pruefsumme, aber doppelte, feste oder unbekannte Eintraege.
  for (const map of [{keys: [['w', 'q']], codes: [], pads: []}, {keys: [['w', 'p']], codes: [], pads: []}, {keys: [['zz', 'l']], codes: [], pads: []}, {keys: [], codes: [], pads: [['e', 0]]}, {keys: [], codes: [], pads: [['e', 9]]}, {keys: [], codes: [['<b>', 'w']], pads: []}, {keys: [['w', 'l'], ['w', 'k']], codes: [], pads: []}, null, 5]) {
    const text = await page.evaluate(map => qa.encode8({...qa.save13(), revision: 4, map}), map);
    assert.match(await lade(text), /Ungültige Tastenbelegung/, JSON.stringify(map)); assert.equal(await page.textContent('#apLoad'), 'Stand laden');
  }
  assert.match(await lade(stand.text.replace('"marks":0', '"marks":1')), /verändert oder beschädigt/);
  assert.deepEqual(problems, []); await close();
});

// Vom gewaehlten Reiter aus mit dem Steuerkreuz ueberall hin: jedes sichtbare Bedienelement muss sich erreichen lassen, auch
// wenn der Reiter gerollt ist und nur Text zeigt (im Querformat des Telefons sass man so zuerst fest).
test('Gamepad im Menue: jedes Bedienelement ist erreichbar, auf jedem Bildschirm', opt, async () => {
  for (const [width, height, gross] of [[1280, 800, false], [844, 390, false], [390, 844, true]]) {
    const {page, problems, close} = await open({viewport: {width, height}}); await mitPad(page);
    const seiten = await page.evaluate(gross => {
      const d = document.querySelector('#apDialog'), aus = []; if (gross) document.querySelector('#apType').click();
      const alle = () => [...d.querySelectorAll('button,select,summary,a[href],canvas[tabindex]')].filter(e => !e.disabled && e.tabIndex >= 0 && e.getClientRects().length);
      const pruefe = (titel, start) => {
        const e0 = document.querySelector(start), war = new Set([e0]), reihe = [e0];
        // Bis ans Ende rollen, dort beginnt die Suche.
        e0.focus(); for (let n = 0, alt; n < 200 && alt !== (alt = document.activeElement.textContent + [...d.querySelectorAll('.sheet')].map(q => q.scrollTop)); n++) druck(13);
        while (reihe.length) { const e = reihe.shift(); for (const k of [12, 13, 14, 15]) {
          if (e.role === 'tab' && k > 13 || e.getAttribute('role') === 'tab' && k > 13) continue;
          e.focus(); for (let n = 0; n < 14 && document.activeElement === e; n++) druck(k);
          const z = document.activeElement; if (!war.has(z)) { war.add(z); reihe.push(z); }
        } }
        aus.push({titel, zahl: alle().length, fehlt: alle().filter(e => !war.has(e)).map(e => e.id || e.textContent)});
      };
      qa.act('p');
      for (let t = 0; t < 5; t++) { document.querySelector('#tab' + t).click(); d.querySelectorAll('details').forEach(q => { q.open = true; }); pruefe('Reiter ' + t, '#tab' + t); }
      document.querySelector('#apGo').click(); qa.act('m'); pruefe('Karte', '#mapClose'); return aus;
    }, gross);
    for (const q of seiten) { assert.ok(q.zahl >= 7, JSON.stringify(q)); assert.deepEqual(q.fehlt, [], `${width} x ${height} ${q.titel}`); }
    assert.deepEqual(problems, []); await close();
  }
});

test('Gamepad im Menue: waehlen, zurueck, Reiter, Karte, Halten; Sticks tauschen kommt in den Spielstand', opt, async () => {
  const {page, problems, close} = await open({viewport: {width: 1100, height: 800}}); await mitPad(page);
  const druck = (i, n) => page.evaluate(([i, n]) => druck(i, n), [i, n]), run = n => page.evaluate(n => qa.run(n), n), fokus = () => page.evaluate(() => document.activeElement.id);
  const lage = () => page.evaluate(() => { const p = probe(); return {x: p.hero.x, z: p.hero.z, air: p.air, cat: p.isCat, dlg: p.dlg, karte: document.querySelector('#apDialog').classList.contains('mapOpen')}; });
  // Measure the specified stick duration in simulation time. Scheduling under CPU load must not
  // turn a 1500 ms hold into a single sampled frame. The real focus, map and scroll handlers still run.
  await page.evaluate(() => {window.padTime26=performance.now();performance.now=()=>window.padTime26});
  const stick = (achsen, ms) => page.evaluate(([a,ms])=>{
    pad.axes=a;
    for(let elapsed=0;elapsed<ms;elapsed+=20){window.padTime26+=Math.min(20,ms-elapsed);frame()}
    pad.axes=[0,0,0,0];window.padTime26+=20;frame();
  },[achsen,ms]);
  await run(3); await druck(9); assert.equal((await lage()).dlg, true, 'Start oeffnet');
  // Was beim Oeffnen noch gehalten wird, waehlt nichts. Der Fokus ist zu sehen.
  await druck(5); assert.equal(await fokus(), 'tab4', 'RB blaettert'); await druck(5); assert.equal(await fokus(), 'tab1'); await druck(4); await druck(4); await druck(4); assert.equal(await fokus(), 'tab3', 'LB blaettert reihum'); await druck(4);
  assert.equal(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid', 'Rahmen um den Fokus');
  // With no WebGL the renderer select is intentionally disabled. Check that it is skipped.
  const [cpu,disabled] = await page.evaluate(()=>[qa.cpuOnly,document.querySelector('#apRenderer').disabled]);
  assert.equal(disabled,cpu);assert.equal(cpu,!webgl);
  await druck(13);
  if(!cpu){assert.equal(await fokus(),'apRenderer');await druck(13)}
  if(await fokus()==='apSun')await druck(14);
  assert.equal(await fokus(),'apRes');await druck(15);assert.equal(await fokus(),'apSun');
  await page.evaluate(() => { document.querySelector('#apSun').addEventListener('change', e => { window.gewechselt = e.target.selectedIndex; }); }); await druck(0); assert.equal(await page.evaluate(() => window.gewechselt), 1, 'A schaltet die Auswahl weiter');
  await page.keyboard.press('Shift'); assert.equal(await page.evaluate(() => document.querySelector('#apDialog').classList.contains('pad21')), false, 'Tastatur nimmt den Rahmen weg');
  // B schliesst, auch wenn im Spiel etwas anderes darauf liegt, und springt dort nicht gleich los, solange es gehalten wird.
  await page.evaluate(() => qa.useMapping20({keys: [], codes: [], pads: [[' ', 1], ['e', 0]]}));
  await page.evaluate(() => { frame(); pad.buttons[1].pressed = true; frame(); }); assert.equal((await lage()).dlg, false, 'B geht zurueck');
  await run(5); assert.equal((await lage()).air, false, 'gehaltenes B springt nicht'); await page.evaluate(() => { pad.buttons[1].pressed = false; }); await run(3); await druck(1); assert.equal((await lage()).air, true, 'neu gedruecktes schon'); await run(90);
  await page.evaluate(() => qa.useMapping20({keys: [], codes: [], pads: []}));
  // Halten wiederholt nach einer Pause, ein kurzer Stoss bewegt um eins.
  // The menu deliberately scrolls first if the next control is far outside its panel.
  // Make the starting row visible and check its geometry before testing a single focus move.
  const startRow=async()=>{
    const ready=await page.evaluate(()=>{
      const row=document.querySelector('[data-key=w]'),panel=document.querySelector('#sheet1');
      row.focus({preventScroll:true});row.scrollIntoView({block:'center',behavior:'instant'});
      const r=row.getBoundingClientRect(),b=panel.getBoundingClientRect();
      return document.activeElement===row&&r.height>0&&r.top>=b.top-1&&r.bottom<=b.bottom+1
    });
    assert.ok(ready,'Die erste Tastenzeile muss im sichtbaren Bereich liegen')
  };
  await druck(9); await page.evaluate(() => { document.querySelector('#tab1').click(); document.querySelector('#mapping18').open = true; });
  await startRow();
  await stick([0, 1, 0, 0], 60); const eins = await page.evaluate(() => document.activeElement.dataset.key); assert.ok(eins && eins !== 'w', 'ein Stoss, ein Schritt: ' + eins);
  await startRow(); await stick([0, 1, 0, 0], 1500); const viele = await page.evaluate(() => [...document.querySelectorAll('#sheet1 button,#sheet1 summary')].indexOf(document.activeElement) - [...document.querySelectorAll('#sheet1 button,#sheet1 summary')].indexOf(document.querySelector('[data-key=w]')));
  assert.ok(viele >= 6, 'gehalten laeuft der Fokus weiter: ' + viele);
  const oben = await page.evaluate(() => { const s = document.querySelector('#sheet1'); s.scrollTop = 0; return s.scrollTop; }); await stick([0, 0, 0, 1], 300); assert.ok(await page.evaluate(() => document.querySelector('#sheet1').scrollTop) > oben + 60, 'rechter Stick blaettert');
  // Datei und Vollbild brauchen eine Eingabe, die ein Gamepad nicht ist: sagen statt schweigen. Playwright selbst gilt als Eingabe, darum nachgestellt.
  await page.evaluate(() => { Object.defineProperty(navigator, 'userActivation', {value: {isActive: false}, configurable: true}); document.querySelector('#tab3').click(); document.querySelector('#apLoad').focus(); }); await druck(0); assert.match(await page.textContent('#apStatus'), /nur per Taste, Maus oder Finger/);
  // Karte: Stick verschiebt, RB vergroessert, A waehlt die Mitte, noch einmal A markiert das Ziel.
  await druck(1); assert.equal((await lage()).dlg, false); await run(3); await page.evaluate(() => qa.act('m')); await page.evaluate(() => { frame(); });
  await druck(5); const k1 = await page.evaluate(() => qa.lens14()); assert.equal(k1.k, 2, 'RB vergroessert'); await stick([1, 0, 0, 0], 250); const k2 = await page.evaluate(() => qa.lens14()); assert.ok(k2.x > k1.x + 8, 'Stick verschiebt'); assert.equal(await fokus(), 'riverMap');
  await druck(4); assert.equal(await page.evaluate(() => qa.lens14().k), 1, 'LB verkleinert');
  await page.evaluate(() => document.querySelector('[data-place="3"]').focus()); await druck(0); assert.equal(await fokus(), 'mark13', 'nach der Wahl liegt der Fokus auf Ziel markieren'); await druck(0);
  assert.equal((await lage()).dlg, false); assert.equal(await page.evaluate(() => qa.world13().pin?.id), 3, 'Ziel gesetzt'); await run(3);
  // Sticks tauschen: rechts laufen, auch im Menue. Nur dann schreibt der Spielstand Fassung 5.
  await page.evaluate(() => { qa.act('p'); document.querySelector('#tab1').click(); document.querySelector('#padMap20').open = true; document.querySelector('#padsSwap21').focus(); }); await druck(0); assert.equal(await page.getAttribute('#padsSwap21', 'aria-pressed'), 'true');
  const stand = await page.evaluate(async () => { const b = qa.save13(); return {rev: b.revision, text: await qa.encode8(b)}; }); assert.equal(stand.rev, 5);
  await druck(1); await run(3); const a = await lage(); await page.evaluate(() => { pad.axes = [0, 0, 0, -1]; }); await run(30); const b = await lage(); await page.evaluate(() => { pad.axes = [0, 0, 0, 0]; }); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > .8, 'rechter Stick laeuft'); await run(30);
  const gelesen = await page.evaluate(async t => { const f = x => qa.decode13(new File([x], 'a.json')).then(b => b.map, e => e.message); const gut = await f(t), o = JSON.parse(t); delete o.sha256; const neu = async v => qa.encode8({...o, ...v}); return {gut, alt: await f(await neu({revision: 4})), leer: await f(await neu({map: {...o.map, sticks: undefined}})), falsch: await f(await neu({map: {...o.map, sticks: 1}}))}; }, stand.text);
  assert.deepEqual(gelesen, {gut: {keys: [], codes: [], pads: [], sticks: true}, alt: 'Ungültige Tastenbelegung.', leer: 'Ungültige Tastenbelegung.', falsch: 'Ungültige Tastenbelegung.'});
  await page.evaluate(() => { qa.act('p'); document.querySelector('#padsReset20').click(); }); assert.equal(await page.evaluate(() => qa.mapping20()), null, 'Standard setzt auch die Sticks zurueck');
  await page.evaluate(m => qa.useMapping20(m), gelesen.gut); assert.equal(await page.getAttribute('#padsSwap21', 'aria-pressed'), 'true', 'Laden tauscht wieder');
  // B bricht auch die Geraetepruefung ab, der gehaltene Knopf vom Start nicht.
  await page.evaluate(() => { document.querySelector('#tab2').click(); document.querySelector('#start20').focus(); frame(); pad.buttons[0].pressed = true; frame(); frame(); }); assert.equal((await lage()).dlg, false, 'Pruefung laeuft');
  await page.evaluate(() => { pad.buttons[0].pressed = false; frame(); }); await druck(1); await page.evaluate(() => { pad.buttons[1].pressed = true; frame(); pad.buttons[1].pressed = false; frame(); }); assert.match(await page.inputValue('#text20'), /Abgebrochen/);
  assert.deepEqual(problems, []); await close();
});

test('Geraet pruefen: misst fertige Bilder, stellt das Spiel wieder her, bricht sauber ab', opt, async () => {
  const {page, problems, close} = await open({viewport: {width: 320, height: 240}});
  const zustand = () => page.evaluate(() => { const p = probe(); return JSON.stringify([p.hero.x, p.hero.y, p.hero.z, p.hero.h, p.yaw, p.pitch, p.zoom, p.stage, p.isCat, p.cleared, document.querySelector('#apRenderer').value]); });
  const los = () => page.evaluate(() => { frame(); if (!probe().dlg) qa.act('p'); document.querySelector('#tab2').click(); document.querySelector('#start20').click(); });
  const laeuft = () => page.evaluate(() => !document.querySelector('#check20').hidden);
  await page.evaluate(() => { qa.act('x'); qa.keys.add('w'); qa.run(40); qa.keys.clear(); qa.run(40); qa.act('3'); qa.span20(.12); });
  const vorher = await zustand(), modus = await page.evaluate(() => { frame(); return probe().renderer; }); await los(); assert.equal(await laeuft(), true);
  // Nach jedem gemessenen Bild darf fuer die Grafik keine Arbeit mehr anstehen: ein eigenes Zuruecklesen kommt sofort zurueck.
  const messung = await page.evaluate(async () => {
    const gl = document.querySelector('#view').getContext('webgl'), px = new Uint8Array(4), alle = {bild: 0, rest: 0, n: 0, stille: 0};
    for (let k = 0; k < 3000 && !document.querySelector('#check20').hidden; k++) {
      const f = probe().frame, a = performance.now(); frame(); const b = performance.now();
      if (probe().frame === f) alle.stille++; else if (gl && probe().renderer !== 'cpu') { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); alle.bild += b - a; alle.rest += performance.now() - b; alle.n++; }
      await new Promise(r => setTimeout(r, 4));
    }
    return alle;
  });
  assert.equal(await laeuft(), false, 'fertig'); assert.ok(messung.stille > modi().length * 3, 'vor jeder Reihe ruht das Zeichnen ' + JSON.stringify(messung));
  if (webgl) assert.ok(messung.n > 30 && messung.rest < messung.bild * .3, 'fertige Bilder ' + JSON.stringify(messung));
  const text = await page.inputValue('#text20'), namen = {light: 'Leicht', full: 'Detail', cpu: 'CPU'};
  for (const m of modi()) assert.match(text, new RegExp(namen[m] + ' · \\d+ × \\d+\\n  Kiesweg  [\\d,]+ / [\\d,]+ \\(\\d+\\)\\n  Atelierhaus  [\\d,]+ / .*\\n  Weitblick  [\\d,]+ / '), text);
  assert.doesNotMatch(text, /nicht gemessen \(|unvollständig|NaN|undefined|Infinity/); assert.match(text, /Ergebnis: .+\nGerät und Browser: $/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'result20'); assert.equal(await zustand(), vorher, 'Spielstand unveraendert');
  await page.evaluate(() => { document.querySelector('#apGo').click(); frame(); frame(); }); assert.equal(await page.evaluate(() => probe().renderer), modus);
  const mitte = () => page.evaluate(async () => { for (let k = 0; k < 40; k++) { frame(); await new Promise(r => setTimeout(r, 4)); } });
  await los(); await mitte(); await page.keyboard.press('Escape'); assert.equal(await laeuft(), false, 'Esc'); assert.match(await page.inputValue('#text20'), /unvollständig: Abgebrochen/); assert.equal(await zustand(), vorher);
  await los(); await mitte(); await page.evaluate(() => dispatchEvent(new Event('blur'))); assert.equal(await laeuft(), false, 'Fensterwechsel'); assert.match(await page.textContent('#verdict20'), /gewechselt/); assert.equal(await zustand(), vorher);
  if (webgl) {
    await los(); await mitte(); await page.evaluate(() => { const c = document.querySelector('#view'); window.verlust = c.getContext('webgl').getExtension('WEBGL_lose_context'); verlust.loseContext(); });
    await warte(page, () => probe().glLost); assert.equal(await laeuft(), false, 'Grafikverlust'); assert.match(await page.textContent('#verdict20'), /Grafik wurde unterbrochen/);
    await page.evaluate(() => verlust.restoreContext()); assert.ok(await erholt(page), 'Grafik kommt zurueck'); assert.equal(await zustand(), vorher);
  }
  assert.deepEqual(problems, []); await close();
});

// axe-core findet nur einen Teil moeglicher Huerden (Namen, Rollen, Kontraste), das aber zuverlaessig bei jeder Aenderung.
// Mit eigener Uhr, die nur mit den Bildern laeuft: so haengt das Ergebnis nicht davon ab, wie schnell der Rechner ist, der prueft.
// Bis R23 hoerte die Messung nach zwoelf Sekunden auf, ab sechs Sekunden je Bild waren das erst zwei Bilder und damit keine Zeit.
for (const [je, wie] of [[3500, 'dreieinhalb'], [7000, 'sieben']]) test(`Geraet pruefen: auch bei ${wie} Sekunden je Bild steht hinter jeder Ansicht eine Zeit`, opt, async () => {
  const {page, problems, close} = await open({viewport: {width: 320, height: 240}});
  const text = await page.evaluate(je => {
    let uhr = performance.now(); performance.now = () => uhr; const lesen = WebGLRenderingContext.prototype.readPixels; WebGLRenderingContext.prototype.readPixels = function (...a) { uhr += je; return lesen.apply(this, a); };
    frame(); qa.act('p'); document.querySelector('#tab2').click(); document.querySelector('#start20').click();
    for (let k = 0; k < 4000 && !document.querySelector('#check20').hidden; k++) { uhr += 17; frame(); }
    return document.querySelector('#text20').value;
  }, je);
  assert.doesNotMatch(text, /nicht gemessen \(|unvollständig/, text); const n = [...text.matchAll(/ \((\d+)\)$/gm)].map(m => Number(m[1])); assert.ok(n.every(v => v >= 3), text);
  // Die CPU liest nicht aus der Grafikkarte zurueck, ihre Bilder kosten auf dieser Uhr keine Zeit und werden deshalb nicht gewertet.
  if (webgl) { for (const m of modi().filter(m => m !== 'cpu')) assert.match(text, new RegExp({light: 'Leicht', full: 'Detail'}[m] + ` · \\d+ × \\d+\\n(  \\S+  ${je},0 / ${je},0 \\(\\d+\\)\\n){3}`), text); }
  assert.deepEqual(problems, []); await close();
});
test('axe-core findet keine Verstoesse gegen WCAG A und AA', {...opt, skip: opt.skip || (axe ? false : 'axe-core nicht installiert')}, async () => {
  const {page, problems, close} = await open({viewport: {width: 900, height: 700}}); await page.evaluate(() => frame()); await page.evaluate(axe);
  const pruefe = async (wo, ziel) => {
    const r = await page.evaluate(z => axe.run(z, {runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']}).then(r => ({gut: r.passes.length, schlecht: r.violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '))})), ziel);
    assert.ok(r.gut > 5, wo); assert.deepEqual(r.schlecht, [], wo);
  };
  await pruefe('Spiel', '#apHud');
  for (const i of [0, 1, 2, 3, 4]) {
    await page.evaluate(i => { if (!probe().dlg) qa.act('p'); document.querySelector('#tab' + i).click(); document.querySelectorAll('dialog[open] details').forEach(d => { d.open = true; }); if (i === 2) document.querySelector('#result20').hidden = false; }, i);
    await pruefe('Reiter ' + i, 'dialog[open]');
  }
  await page.evaluate(() => { document.querySelector('#apGo').click(); qa.act('m'); }); await pruefe('Karte', 'dialog[open]');
  assert.deepEqual(problems, []); await close();
});

test('Hoher Kontrast: gewaehlter Reiter und eingeschaltete Knoepfe bleiben erkennbar', opt, async t => {
  const {page, problems, close} = await open({forcedColors: 'active'});
  if (!await page.evaluate(() => matchMedia('(forced-colors: active)').matches)) { await close(); return t.skip('Browser stellt hohen Kontrast nicht nach'); }
  const farben = await page.evaluate(() => {
    frame(); qa.act('p'); document.querySelector('#tab2').click(); const f = s => { const e = document.querySelector(s), c = getComputedStyle(e); return c.backgroundColor + ' ' + c.color; };
    return {an: f('#tab2'), aus: f('#tab1'), ton: f('#apAudio'), schrift: f('#apType')};
  });
  assert.notEqual(farben.an, farben.aus); assert.notEqual(farben.ton, farben.schrift, 'Ton an gegen Schrift aus'); assert.equal(farben.an, farben.ton);
  assert.deepEqual(problems, []); await close();
});

test('Ein fremder Skriptfehler nach dem Start meldet keinen Startfehler', opt, async () => {
  const {page, close} = await open();
  assert.equal(await page.evaluate(() => { frame(); dispatchEvent(new ErrorEvent('error', {message: 'Script error.'})); return document.querySelector('#apProblem').hidden; }), true);
  await close();
});

// Laeuft im Browser: jedes sichtbare Bedienelement ist gross genug, im Bild, nicht verdeckt und nicht ueberlappt.
function bedienbar() {
  const aus = [], dlg = document.querySelector('dialog[open]'), min = dlg ? 24 : 44, lagen = [];
  const alle = [...(dlg || document.querySelector('#apHud')).querySelectorAll('button,select,input,summary,textarea')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  for (const e of alle) {
    if (dlg) e.scrollIntoView({block: 'center'});
    const r = e.getBoundingClientRect(), name = e.id || e.dataset.ap || e.dataset.key || e.textContent.trim(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (r.width < min - .5 || r.height < min - .5) aus.push(name + ' klein');
    if (r.left < -.5 || r.top < -.5 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5) aus.push(name + ' ausserhalb');
    else if (!e.disabled && !(t && (e.contains(t) || t.closest('label')?.contains(e)))) aus.push(name + ' verdeckt');
    if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2) aus.push(name + ' abgeschnitten');
    if (e.querySelector('kbd:empty')) aus.push(name + ' ohne Taste');
    if (!dlg) for (const [n, q] of lagen) if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1) aus.push(name + ' ueberlappt ' + n);
    lagen.push([name, r]);
  }
  return {zahl: alle.length, aus};
}
// Jede Groesse in Maus- und Touch-Ansicht: normal, mit "Grosse Schrift" aus dem Menue und mit 30 % groesserer Schrift.
// Die beiden letzten bekommen dazu die Textabstaende aus WCAG 2.2, 1.4.12 (Zeile 1,5, Zeichen 0,12 em, Wort 0,16 em) und eine
// breite Festbreitenschrift. So haengt das Ergebnis nicht davon ab, wie breit die Systemschrift des Rechners gerade ist.
test('Bedienung passt auf kleine und grosse Bildschirme, auch mit grosser und weit gesetzter Schrift', opt, async () => {
  await Promise.all([[320, 568], [390, 844], [844, 390], [1280, 720]].map(async ([width, height]) => { for (const touch of [false, true]) for (const schrift of ['', 'gross', 'weit']) {
    const {page, problems, close} = await open({viewport: {width, height}}), ort = `${width}x${height} ${touch ? 'Touch' : 'Maus'}${schrift && ' ' + schrift} `;
    await page.evaluate(([touch, schrift]) => {
      const hud = document.querySelector('#apHud'); frame(); if (hud.classList.contains('touch') !== touch) document.querySelector('#apTouch').click(); frame();
      if (hud.classList.contains('touch') !== touch) throw Error('Ansicht nicht umgestellt');
      if (schrift === 'gross') { document.querySelector('#apType').click(); frame(); if (!document.documentElement.classList.contains('readable')) throw Error('Schrift nicht umgestellt'); }
      const alle = [...document.querySelectorAll('#apHud *, #apDialog *')], mass = alle.map(e => parseFloat(getComputedStyle(e).fontSize));
      if (schrift) alle.forEach((e, i) => { e.style.fontFamily = 'monospace'; e.style.fontSize = mass[i] * (schrift === 'weit' ? 1.3 : 1) + 'px'; e.style.lineHeight = 1.5; e.style.letterSpacing = '.12em'; e.style.wordSpacing = '.16em'; });
    }, [touch, schrift]);
    const pruefe = async wo => { const r = await page.evaluate(bedienbar); assert.ok(r.zahl > 3, ort + wo); assert.deepEqual(r.aus, [], ort + wo); };
    await pruefe('Spiel'); await page.evaluate(() => qa.act('p'));
    for (const i of [0, 1, 2, 4]) { await page.evaluate(i => { document.querySelector('#tab' + i).click(); document.querySelectorAll('dialog[open] details').forEach(d => { d.open = true; }); document.querySelector('#result20').hidden = false; }, i); await pruefe('Reiter ' + i); }
    if (schrift !== 'weit') assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#gaben25 b')].filter(b => b.offsetHeight > 2.2 * parseFloat(getComputedStyle(b).fontSize) && !b.textContent.includes(' ')).map(b => b.textContent)), [], ort + 'Namen in einem Stueck');
    await page.evaluate(() => { document.querySelector('#apGo').click(); qa.act('m'); }); await pruefe('Karte');
    if (width === 390 && touch && !schrift) {
      // Gegenprobe: die Pruefung muss eingebaute Fehler auch melden.
      const r = await page.evaluate(() => { document.querySelector('dialog[open]').close(); }).then(() => page.evaluate(() => {
        const k = document.querySelectorAll('#apHud [data-ap]'); for (const e of k) e.style.transition = 'none';
        k[0].style.cssText += ';min-height:0;height:20px'; k[1].style.cssText += ';transform:translateX(-400px)';
        const q = k[2].getBoundingClientRect(), d = document.createElement('div'); d.style.cssText = `position:fixed;z-index:99;left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px`; document.body.append(d);
      })).then(() => page.evaluate(bedienbar));
      for (const wort of ['klein', 'ausserhalb', 'verdeckt']) assert.ok(r.aus.some(a => a.endsWith(wort)), 'Gegenprobe ' + wort + ': ' + r.aus);
    }
    assert.deepEqual(problems, []); await close();
  } }));
});

test('Grafik weg und wieder da: das Spiel haelt an, erholt sich und zeichnet weiter', opt, async t => {
  if (!webgl) return t.skip('kein WebGL in diesem Browser');
  const {page, problems, close} = await open();
  const bild = () => page.evaluate(() => {
    const c = document.querySelector('#view'), gl = c.getContext('webgl2') || c.getContext('webgl'), px = new Uint8Array(4 * 64 * 40), farben = new Set();
    frame(); gl.readPixels(300, 150, 64, 40, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let i = 0; i < px.length; i += 4) farben.add(px[i] + ',' + px[i + 1] + ',' + px[i + 2]); return farben.size;
  });
  for (const mode of ['light', 'full']) {
    await page.evaluate(m => { const e = document.querySelector('#apRenderer'); e.value = m; e.dispatchEvent(new Event('change')); }, mode);
    assert.ok(await bild() > 100, mode + ' vorher');
    await page.evaluate(() => { const c = document.querySelector('#view'), gl = c.getContext('webgl2') || c.getContext('webgl'); window.verlust ??= gl.getExtension('WEBGL_lose_context'); verlust.loseContext(); });
    await warte(page, () => probe().glLost && probe().dlg);
    await page.evaluate(() => { frame(); verlust.restoreContext(); });
    assert.ok(await erholt(page), 'Grafik kommt zurueck');
    await page.evaluate(() => { document.querySelector('#apGo').click(); qa.run(3); });
    assert.ok(await bild() > 100, mode + ' nachher'); assert.equal(await page.evaluate(() => probe().dlg), false);
  }
  assert.deepEqual(problems, []); await close();
});

test('Ohne JavaScript erklaert die Datei, was fehlt; ohne Vollbild-Funktion fehlt der Knopf', opt, async () => {
  // Mehrmals, weil WebKit 26.6 beim Laden frueherer Fassungen ohne Skripte in den meisten, aber nicht in allen Laeufen abstuerzte.
  for (let n = 0; n < 6; n++) {
    const context = await browser.newContext({javaScriptEnabled: false, viewport: {width: 390, height: 664}}), page = await context.newPage();
    await page.goto(FILE); const box = await page.locator('.noScript').last().boundingBox();
    assert.ok(box && box.width > 200 && box.height > 40, 'Hinweis sichtbar'); await context.close();
  }
  const spiel = await open();
  const lage = await spiel.page.evaluate(() => { frame(); return [document.fullscreenEnabled === true, document.querySelector('#apFull').getClientRects().length > 0]; });
  assert.equal(lage[0], lage[1]); await spiel.close();
});

test('Laufen ohne Dauerdruck: weiterlaufen, lenken, uebernehmen, einrasten; im Spielstand und mit alten Staenden', opt, async () => {
  const {page, problems, close} = await open(); await mitPad(page);
  const klick = s => page.evaluate(s => document.querySelector(s).click(), s), run = n => page.evaluate(n => qa.run(n), n), modus = () => page.textContent('#apMode');
  const lage = () => page.evaluate(() => { const p = probe(); return {x: p.hero.x, z: p.hero.z, v: p.hero.speed, h: p.hero.h, yaw: p.yaw, sneak: p.hero.sneak, dlg: p.dlg}; }), tempo = async (n = 20) => { await run(n); return (await lage()).v; };
  // Ein ebenes freies Feld von 28 mal 28 Metern.
  const mitte = await page.evaluate(() => { for (let x = -260; x < 260; x += 8) for (let z = -260; z < 260; z += 8) { const h = qa.height(x, z); let frei = true; for (let a = -14; a <= 14 && frei; a += 1) for (let b = -14; b <= 14 && frei; b += 1) frei = qa.valid(x + a, z + b) && Math.abs(qa.height(x + a, z + b) - h) < .08; if (frei && !qa.logs.some(l => Math.hypot(l.x - x, l.z - z) < 20)) return [x, z]; } return null; });
  assert.ok(mitte, 'freies Feld'); const platz = () => page.evaluate(([x, z]) => { qa.here(x, z); qa.aim(0); }, mitte); await platz();
  // Ein Druck genuegt, der Blick lenkt, ein zweiter haelt an.
  await page.keyboard.press('b'); assert.ok(Math.abs(await tempo() - 4.05) < .1, 'laeuft von selbst'); assert.equal(await modus(), 'Läuft');
  await page.keyboard.down('ArrowRight'); await run(40); await page.keyboard.up('ArrowRight'); await run(40); { const l = await lage(); assert.ok(l.yaw > 1 && Math.abs(l.h - l.yaw) < .1, 'Blick lenkt'); }
  await page.keyboard.press('b'); assert.equal(await tempo(), 0, 'nochmals B haelt an');
  // Eine gehaltene Richtung laeuft nach dem Loslassen weiter, der naechste eigene Schritt uebernimmt.
  await platz(); await page.keyboard.down('a'); await run(5); await page.keyboard.press('b'); await run(5); await page.keyboard.up('a'); { const a = await lage(); assert.ok(await tempo() > 4); const b = await lage(); assert.ok(b.x < a.x - .5 && Math.abs(b.z - a.z) < .1, 'behaelt die Richtung nach links'); }
  await page.keyboard.down('d'); await run(5); await page.keyboard.up('d'); assert.equal(await tempo(), 0, 'eigener Schritt uebernimmt');
  // Ruhen, Pause und ein Hindernis halten an.
  await platz(); await page.keyboard.press('b'); await run(5); await page.keyboard.press('r'); assert.equal(await tempo(), 0, 'Ruhen'); await page.keyboard.press('b'); await run(5); await page.keyboard.press('p'); await klick('#apGo'); assert.equal(await tempo(), 0, 'Pause');
  await page.evaluate(([x, z]) => { while (qa.valid(x, z - .1)) z -= .1; qa.here(x, z); qa.aim(0); }, mitte); await page.keyboard.press('b'); await run(50); assert.equal(await modus() === 'Läuft', false, 'Hindernis'); assert.match(await page.textContent('#apNote'), /nicht weiter|seitlich/);
  // Ohne Einrasten sprintet nur die gehaltene Taste, mit Einrasten schaltet ein Druck. Schleichen loest den Sprint ab.
  await platz(); await page.keyboard.press('b'); await page.keyboard.press('Shift'); assert.ok(await tempo() < 4.2, 'ohne Einrasten kein Sprint'); await page.keyboard.down('Shift'); assert.ok(await tempo() > 7, 'gehalten schon'); await page.keyboard.up('Shift');
  await page.keyboard.press('p'); await klick('#latch22'); assert.equal(await page.getAttribute('#latch22', 'aria-pressed'), 'true'); await klick('#apGo'); await platz();
  await page.keyboard.press('b'); await page.keyboard.press('Shift'); assert.ok(await tempo() > 7, 'eingerastet'); assert.equal(await modus(), 'Läuft · Sprint'); await page.keyboard.press('Shift'); assert.ok(await tempo() < 4.2, 'und wieder aus');
  await page.keyboard.press('Shift'); await page.keyboard.press('c'); assert.ok(await tempo() < 1.6, 'Schleichen geht vor'); await page.keyboard.press('Shift'); assert.ok(await tempo() > 7 && !(await lage()).sneak, 'Sprint beendet das Schleichen'); await page.keyboard.press('Shift'); await page.keyboard.press('b');
  // Gamepad: Steuerkreuz nach unten laeuft weiter, RB rastet ein.
  await platz(); await run(3); await page.evaluate(() => druck(13)); assert.ok(Math.abs(await tempo() - 4.05) < .1, 'Steuerkreuz'); await page.evaluate(() => druck(5)); assert.ok(await tempo() > 7, 'RB'); await page.evaluate(() => { druck(5); druck(13); }); assert.equal(await tempo(), 0);
  // Steuerfeld: loslassen laeuft weiter, antippen haelt an. Ein kleiner Ausschlag rastet nicht ein.
  await page.evaluate(() => { if (!document.querySelector('#apHud').classList.contains('touch')) document.querySelector('#apTouch').click(); }); await platz();
  const feld = async (dx, dy) => { const r = await page.locator('#apPad').boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await page.mouse.move(x, y); await page.mouse.down(); if (dx || dy) await page.mouse.move(x + dx * r.width, y + dy * r.height); await run(3); await page.mouse.up(); };
  await feld(0, -.45); assert.ok(await tempo() > 7, 'Steuerfeld eingerastet'); await feld(0, 0); assert.equal(await tempo(), 0, 'antippen haelt an'); await feld(0, -.13); assert.equal(await tempo(), 0, 'kleiner Ausschlag');
  // Getauscht liegt das Feld zum Laufen rechts.
  await page.keyboard.press('p'); await klick('#padsSwap21'); await klick('#apGo'); const [lauf, blick] = [await page.locator('#apPad').boundingBox(), await page.locator('#apCam').boundingBox()]; assert.ok(lauf.x > blick.x + 200, 'Steuerfelder getauscht'); assert.match(await page.getAttribute('#apPad', 'aria-label'), /rechter/);
  // Spielstand: die niedrigste Fassung, die alles fasst. Aeltere Dateien duerfen B anders belegt haben.
  const lies = await page.evaluate(async () => {
    const f = async (map, revision) => { const b = {...qa.save13(), revision, map}; try { return (await qa.decode13(new File([await qa.encode8(b)], 'a.json'))).map; } catch (e) { return e.message; } }, stand = () => { const b = qa.save13(); return {rev: b.revision, map: b.map}; };
    const r = {jetzt: stand()}; qa.useMapping20({keys: [], codes: [], pads: [], latch: true}); r.nur = stand(); qa.useMapping20({keys: [], codes: [], pads: []}); r.standard = stand();
    const alt = {keys: [['f', 'b']], codes: [], pads: [['f', 13], ['g', -1]]}; r.alt = await f(alt, 4); qa.useMapping20(r.alt); r.danach = stand(); r.rund = await f(r.danach.map, 6);
    r.falsch = [await f({keys: [], codes: [], pads: [], latch: true}, 5), await f({keys: [], codes: [], pads: [], latch: 1}, 6), await f({keys: [['f', 'b']], codes: [], pads: []}, 6), await f({keys: [['f', 'b'], ['b', 'b']], codes: [], pads: []}, 6)];
    const tasten = ['w', 's', 'a', 'd', 'shift', 'b', ' ', 'e', 'x', 'c', 'q', 'g', 'm', 'f', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'r', 't', 'h', 'v'], fern = tasten.map((k, i) => [k, i ? tasten[i - 1] : 'v']); r.gross = (await qa.encode8({...qa.save13(), revision: 6, map: {keys: fern, codes: fern.map(([, v], i) => ['NumpadSubtract' + i, v]), pads: r.danach.map.pads, sticks: true, latch: true}})).length;
    return r;
  });
  assert.deepEqual([lies.jetzt.rev, lies.jetzt.map.latch, lies.jetzt.map.sticks], [6, true, true]); assert.deepEqual([lies.nur.rev, lies.nur.map.sticks], [6, undefined]); assert.deepEqual([lies.standard.rev, lies.standard.map], [3, undefined]);
  assert.deepEqual(lies.alt, {keys: [['f', 'b']], codes: [], pads: [['f', 13], ['g', -1]]}, 'alter Stand laedt'); assert.equal(lies.danach.rev, 6); assert.deepEqual(new Map(lies.danach.map.keys).get('b'), 'f', 'Weiterlaufen bekommt die frei gewordene Taste'); assert.deepEqual(new Map(lies.danach.map.pads).get('b'), 10); assert.deepEqual(lies.rund, lies.danach.map);
  assert.deepEqual(lies.falsch, Array(4).fill('Ungültige Tastenbelegung.')); assert.ok(lies.gross < 2048, 'groesste Datei ' + lies.gross);
  assert.deepEqual(problems, []); await close();
});

// Ein Hund auf freiem Feld, wach und ohne Vorwissen; alle anderen bleiben, wo sie sind.
const hundHin = page => page.evaluate(() => {
  window.hundAuf = (d, x, z, h, state = 'streift') => Object.assign(d, {x, z, y: qa.floor(x, z), h, state, warn26: 0, doubt: 0, calm: 0, knows: false, since: 0, t: 5, goal: null, plan: [], speed: 0, stuck: 0, last: null, sees: false});
  // Das erste flache Feld mit so viel Platz ringsum.
  window.freiesFeld = r => { for (let z = -300; z <= 300; z += 12) for (let x = -360; x <= 360; x += 12) { let ok = true; for (let q = 0; q <= r && ok; q += 1.5) for (let k = 0; k < 24 && ok; k++) { const X = x + q * Math.cos(k * Math.PI / 12), Z = z + q * Math.sin(k * Math.PI / 12); ok = qa.valid(X, Z, .3) && Math.abs(qa.floor(X, Z) - qa.floor(x, z)) < q * .12 + .1; } if (ok) return [x, z]; } throw Error('kein Feld'); };
  window.laufZu = (x, z) => { const q = qa.hero(); qa.aim(Math.atan2(x - q.x, q.z - z)); };
});

test('Sprint: Tempo waechst mit dem Ausschlag, das Hoechste liegt aussen am Ring des grossen Steuerfelds', opt, async () => {
  for (const [width, height, mindest] of [[360, 800, 140], [800, 360, 140], [568, 280, 100]]) {
    const {page, problems, close} = await open({viewport: {width, height}});
    await page.evaluate(() => { if (!document.querySelector('#apHud').classList.contains('touch')) document.querySelector('#apTouch').click(); qa.dogMode('keine'); frame(); });
    const feld = await page.locator('#apPad').boundingBox(); assert.ok(feld.width >= mindest, `Steuerfeld ${feld.width} bei ${width}x${height}`);
    const [x, y] = [feld.x + feld.width / 2, feld.y + feld.height / 2], tempo = [];
    for (const teil of [.1, .2, .29, .34, .37, .4, .48]) {
      await page.evaluate(() => { qa.here(-70, 185); qa.aim(3.1416); }); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y - teil * feld.width);
      tempo.push(await page.evaluate(() => { let v = 0; for (let i = 0; i < 70; i++) { qa.run(1); v = Math.max(v, probe().hero.speed); } return v; })); await page.mouse.up(); await page.evaluate(() => qa.run(30));
    }
    const text = `${width}x${height} ` + tempo.map(v => v.toFixed(2)).join(' ');
    assert.ok(tempo.every((v, i) => !i || v >= tempo[i - 1] - .01), text); assert.ok(tempo[2] < 4.2 && tempo[2] > 3.6 && tempo[4] < 11 && tempo[4] > 5 && tempo[5] > 12.9 && tempo[6] < 13.2, text);
    assert.equal(await page.evaluate(() => probe().hero.speed), 0, 'steht nach dem Loslassen'); assert.deepEqual(problems, []); await close();
  }
});

test('Umwelt: beide Tiere springen auf jede Art von Ding, kurz gedrueckt springt niedriger, im Sprint geht es von selbst ueber Niedriges', opt, async () => {
  const {page, problems, close} = await open(); await hundHin(page);
  const r = await page.evaluate(() => {
    qa.dogMode('keine'); const out = {auf: {}}, arten = {};
    for (const t of qa.tops) if (t.kind !== 'ast') (arten[t.kind + (t.y - qa.floor(t.x, t.z)).toFixed(1)] ??= []).push(t);
    for (const cat of [false, true]) {
      if (probe().isCat !== cat) qa.act('x');
      for (const [art, liste] of Object.entries(arten)) {
        // Oberste Stelle dort: ein Ballen unter einem anderen ist von oben verdeckt.
        const t = liste.find(t => !qa.tops.some(o => o !== t && o.y > t.y + .1 && Math.hypot(o.x - t.x, o.z - t.z) < 1.1)); if (!t) continue; let oben = false;
        for (let k = 0; k < 8 && !oben; k++) {
          const w = k * Math.PI / 4 + .2, R = (t.r || Math.max(t.a, t.b)) + 2.2, x = t.x + R * Math.cos(w), z = t.z + R * Math.sin(w); if (!qa.valid(x, z, .2)) continue;
          qa.here(x, z); qa.keys.clear(); qa.keys.add('w');
          for (let i = 0; i < 240 && !oben; i++) { const q = qa.hero(); laufZu(t.x, t.z); if (!q.air && q.speed < 2 && i > 10) qa.act(' '); qa.run(1); const s = qa.hero(); oben = !s.air && s.top?.kind === t.kind && Math.abs(s.y - t.y) < .4; }
          qa.keys.clear();
        }
        out.auf[(cat ? 'katze ' : 'fuchs ') + art] = oben;
      }
    }
    // Mit einem einzigen Sprung auf den obersten Ballen: hoeher als der Sprung reicht, das Tier zieht sich hoch.
    out.zieh = []; for (const cat of [false, true]) {
      if (probe().isCat !== cat) qa.act('x');
      for (const t of qa.tops.filter(t => t.kind === 'stroh' && t.y - qa.floor(t.x, t.z) > 2).slice(0, 4)) { let ok = 0; for (let k = 0; k < 12; k++) { const w = k * Math.PI / 6, R = Math.max(t.a, t.b) + 3, x = t.x + R * Math.cos(w), z = t.z + R * Math.sin(w); if (!qa.valid(x, z, .2)) continue; qa.here(x, z); laufZu(t.x, t.z); qa.keys.clear(); qa.keys.add('w'); let j = 0; for (let i = 0; i < 150; i++) { if (!j && i > 12 && qa.hero().speed < 2) { qa.act(' '); j = 1; } qa.run(1); if (!qa.hero().air && Math.abs(qa.hero().y - t.y) < .12) { ok++; break; } } } out.zieh.push(ok); } qa.keys.clear();
    }
    // Im vollen Sprint gegen einen hohen Ballen oder Fels: es zieht sich hoch und bleibt oben, sobald man loslaesst. Bis R24 schoss es darueber hinaus.
    // Ohne Falter: sonst springt es nach ihnen statt auf den Fels.
    out.bleibt = []; out.halt = []; for (const cat of [false, true]) {
      qa.flies.forEach(b => { b.gone = 1e6; });
      if (probe().isCat !== cat) qa.act('x'); let oben = 0, zahl = 0, halt = 0, dinge = qa.tops.filter(t => /stroh|fels/.test(t.kind) && t.y - qa.floor(t.x, t.z) > 1.3 && t.y - qa.floor(t.x, t.z) < 1.8 && !qa.tops.some(o => o !== t && o.y > t.y + .1 && Math.hypot(o.x - t.x, o.z - t.z) < 1.6)).slice(0, 8);
      for (const t of dinge) for (let k = 0; k < 8; k++) {
        const w = k * Math.PI / 4 + .3; let ok = true; for (let R = (t.r || Math.max(t.a, t.b)) + 1.6; R < 10 && ok; R += .5) ok = qa.valid(t.x + R * Math.cos(w), t.z + R * Math.sin(w), .3); if (!ok) continue;
        qa.here(t.x + 9 * Math.cos(w), t.z + 9 * Math.sin(w)); qa.keys.clear(); qa.keys.add('w'); qa.keys.add('shift'); zahl++;
        for (let i = 0; i < 150; i++) { const q = qa.hero(); laufZu(t.x, t.z); if (!q.air && i > 20 && Math.hypot(q.x - t.x, q.z - t.z) < 3.4) qa.act(' '); qa.run(1); if (!qa.hero().air && qa.hero().top && qa.hero().y > t.y - .2) break; if (i === 149) ok = false; }
        qa.keys.clear(); qa.run(40); if (ok && qa.hero().top && qa.hero().y > t.y - .2) oben++;
      }
      // Oben auf einem Fels losgelassen: aus 12 m/s haelt es, bevor die Kante kommt.
      for (const t of dinge.filter(t => t.kind === 'fels')) { qa.here(t.x, t.z); Object.assign(qa.hero(), {y: t.y, air: false}); qa.run(2); Object.assign(qa.hero(), {mx: 12, mz: 0}); qa.run(30); halt += qa.hero().y > t.y - .2 ? 1 : -99; }
      out.bleibt.push([oben, zahl]); out.halt.push(halt);
    }
    const hoch = halten => { qa.here(-70, 185); qa.run(5); const y = qa.hero().y; let m = 0; const e = t => document.dispatchEvent(new KeyboardEvent(t, {key: ' ', code: 'Space', bubbles: true})); e('keydown'); for (let i = 0; i < 80; i++) { if (i === halten) e('keyup'); qa.run(1); m = Math.max(m, qa.hero().y - y); } return m; };
    out.kurz = hoch(2); out.lang = hoch(60);
    // Im Sprint auf einen liegenden Stamm zu, ohne Sprungtaste.
    out.drueber = qa.logs.slice(0, 12).map(l => { for (const w of [0, Math.PI / 2, Math.PI, -Math.PI / 2, .8, 2.4]) { const x = l.x + 6 * Math.sin(w), z = l.z - 6 * Math.cos(w); if (![6, 5, 4, 3, 2, -2, -3, -4, -5].every(q => qa.valid(l.x + q * Math.sin(w), l.z - q * Math.cos(w), .4))) continue; qa.here(x, z); qa.keys.clear(); qa.keys.add('w'); qa.keys.add('shift'); let luft = 0; for (let i = 0; i < 100; i++) { laufZu(l.x - 9 * Math.sin(w), l.z + 9 * Math.cos(w)); qa.run(1); luft = Math.max(luft, qa.hero().y - qa.floor(qa.hero().x, qa.hero().z)); } const q = qa.hero(); qa.keys.clear(); return [luft, (q.x - l.x) * Math.sin(w) - (q.z - l.z) * Math.cos(w)]; } return null; }).filter(Boolean);
    return out;
  }), text = JSON.stringify(r);
  assert.ok(Object.keys(r.auf).length >= 14, text); assert.deepEqual(Object.entries(r.auf).filter(([, v]) => !v), []);
  assert.ok(r.kurz > .4 && r.lang > r.kurz * 1.35 && r.lang < 1.9, text);
  assert.ok(r.zieh.length === 8 && r.zieh.every(n => n >= 3), text); assert.ok(r.bleibt.every(([oben, zahl]) => zahl > 20 && oben >= zahl * .9) && r.halt.every(n => n > 0), text);
  assert.ok(r.drueber.length >= 2 && r.drueber.every(([luft, weg]) => luft > .5 && weg < -2), text);
  assert.deepEqual(problems, []); await close();
});

test('Klettern: die Katze kommt auf den Ast jedes Baums und wieder hinunter, springt vom Stamm ab; der Fuchs braucht Anlauf', opt, async () => {
  const {page, problems, close} = await open(); await hundHin(page);
  const r = await page.evaluate(() => {
    qa.dogMode('keine'); const frei = t => { for (let k = 0; k < 12; k++) { const w = k * Math.PI / 6, x = t.x + (t.R + 1.4) * Math.cos(w), z = t.z + (t.R + 1.4) * Math.sin(w); if (qa.valid(x, z, .2) && qa.valid((x + t.x + t.R * Math.cos(w)) / 2, (z + t.z + t.R * Math.sin(w)) / 2, .02) && !qa.climbs.some(o => o !== t && Math.hypot(o.x - x, o.z - z) - o.R < 1.8)) return [x, z]; } };
    const baeume = qa.climbs.map(t => [t, frei(t)]).filter(e => e[1]), fehler = [], out = {zahl: qa.climbs.length, erreichbar: baeume.length};
    qa.act('x');
    baeume.forEach(([t, [x, z]], i) => {
      qa.here(x, z); laufZu(t.x, t.z); qa.hero().h = Math.atan2(t.x - x, z - t.z); qa.act('e'); let n = 0; while (n++ < 400 && qa.hero().top?.kind !== 'ast') qa.run(1);
      const q = qa.hero(), oben = q.top?.kind === 'ast' && !q.air && Math.abs(q.y - t.y) < .02;
      // Neben einem Hochsitz fuehrt dieselbe Taste auf dessen Leiter.
      if (!oben && q.perch) { out.hochsitz = (out.hochsitz || 0) + 1; return; }
      if (!oben) { fehler.push(['hinauf', i, n]); return; }
      qa.run(30); if (qa.hero().top?.kind !== 'ast') { fehler.push(['bleibt', i]); return; }
      if (i % 5) return; qa.act('e'); for (n = 0; n++ < 400 && (qa.hero().trunk || qa.hero().y > qa.floor(qa.hero().x, qa.hero().z) + .05);) qa.run(1);
      if (qa.hero().trunk || !qa.valid(qa.hero().x, qa.hero().z)) fehler.push(['hinunter', i, n]);
    });
    // Kopf voran: die Vorderpfoten greifen ueber den Hinterpfoten an den Stamm, auf der Leiter ebenso.
    const pfoten = () => { const n = qa.mesh(); return qa.soleLists.map(l => l.map(o => [n[o], n[o + 1], n[o + 2]]).reduce((a, b) => b.map((v, i) => a[i] + v / l.length), [0, 0, 0])); }, ueber = p => Math.min(p[0][1], p[1][1]) - Math.max(p[2][1], p[3][1]);
    { const [t, [x, z]] = baeume[3]; qa.here(x, z); laufZu(t.x, t.z); qa.act('e'); qa.run(30); const p = pfoten(); out.stamm = [ueber(p), Math.max(...p.map(q => Math.hypot(q[0] - t.x, q[2] - t.z)))]; }
    { const j = qa.jobs.find(j => j.cat); qa.here(j.x, j.z); qa.act('e'); qa.run(60); out.leiter = ueber(pfoten()); qa.run(200); }
    // Stehen zwei Baeume nah beisammen, gilt der, auf den die Katze schaut.
    out.wahl = []; for (const a of qa.climbs) for (const b of qa.climbs) { const q = Math.hypot(a.x - b.x, a.z - b.z); if (a === b || q > 3.4 || q < 2 || out.wahl.length > 7) continue; const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; if (!qa.valid(x, z, .2)) continue; qa.here(x, z); laufZu(a.x, a.z); qa.hero().h = Math.atan2(a.x - x, z - a.z); qa.act('e'); out.wahl.push(qa.hero().trunk?.t === a); }
    const [t, [x, z]] = baeume[0]; qa.here(x, z); laufZu(t.x, t.z); qa.act('e'); qa.run(50); const am = !!qa.hero().trunk; qa.act(' '); qa.run(3); out.ab = [am, !qa.hero().trunk && qa.hero().air]; qa.run(90);
    qa.act('x'); qa.here(x, z); laufZu(t.x, t.z); qa.act('e'); qa.run(60); out.fuchs = !!qa.hero().trunk || qa.hero().y > qa.floor(qa.hero().x, qa.hero().z) + .05;
    // Der Fuchs hat keine Krallen zum Festhalten: aus dem Stand und mit zwei Schritten Anlauf kommt er nicht hinauf, mit vollem Anlauf auf jeden Baum.
    // Hinunter springt er, statt zu klettern. Am Stamm greifen die Vorderpfoten ueber den Hinterpfoten an die Rinde.
    const ende = qa.fox.vertexCount - 4 * 6 * 12 * 9 - 6 * 16 * 13, fuchspfoten = () => { const n = qa.mesh(); return [0, 1, 2, 3].map(i => { const p = [0, 0, 0]; for (let v = ende - (4 - i) * 270; v < ende - (3 - i) * 270; v++) for (let c = 0; c < 3; c++) p[c] += n[v * 9 + c] / 270; return p; }); };
    const anlauf = (t, weit, w) => {
      qa.here(t.x + weit * Math.cos(w), t.z + weit * Math.sin(w)); qa.keys.clear(); qa.keys.add('w'); qa.keys.add('shift'); let am = false, bild = null;
      for (let i = 0; i < 260; i++) { const q = qa.hero(); if (!am && !q.trunk) laufZu(t.x, t.z); if (q.trunk) { am = true; qa.keys.clear(); if (q.up > .99 && !bild) { const p = fuchspfoten(); bild = [ueber(p), Math.max(...p.map(v => Math.hypot(v[0] - t.x, v[2] - t.z)))]; } } qa.run(1); if (am && !qa.hero().trunk && !qa.hero().air) break; }
      qa.keys.clear(); return {am, oben: qa.hero().top?.kind === 'ast', bild};
    }, bahn = (t, weit) => { for (let k = 0; k < 24; k++) { const w = k * Math.PI / 12; let ok = true; for (let q = t.R + .95; q < weit + .5; q += .4) if (!qa.valid(t.x + q * Math.cos(w), t.z + q * Math.sin(w), .2) || qa.climbs.some(o => o !== t && Math.hypot(o.x - t.x - q * Math.cos(w), o.z - t.z - q * Math.sin(w)) < 1.4)) ok = false; if (ok) return w; } };
    out.anlauf = {zahl: 0, kurz: 0, voll: 0, unten: 0, bild: [9, 0]};
    qa.climbs.forEach((t, i) => {
      const w = i % 7 ? undefined : bahn(t, 7); if (w === undefined) return; const a = out.anlauf; a.zahl++; if (anlauf(t, 2, w).oben) a.kurz++; const v = anlauf(t, 7, w); if (v.oben) a.voll++; if (v.bild) a.bild = [Math.min(a.bild[0], v.bild[0]), Math.max(a.bild[1], v.bild[1])];
      if (v.oben) { qa.act('e'); let n = 0, stamm = false; while (n++ < 300 && (n < 4 || qa.hero().air || qa.hero().trunk)) { qa.run(1); stamm ||= !!qa.hero().trunk; } const q = qa.hero(); if (!stamm && !q.top && qa.valid(q.x, q.z) && q.y < qa.floor(q.x, q.z) + .05) a.unten++; }
    });
    return {...out, fehler};
  }), text = JSON.stringify(r);
  assert.deepEqual(r.fehler, [], text); assert.ok(r.erreichbar > r.zahl * .9 && r.zahl > 200 && (r.hochsitz || 0) <= 3, text); assert.deepEqual(r.ab, [true, true], text); assert.equal(r.fuchs, false, text);
  { const a = r.anlauf; assert.ok(a.zahl > 25 && a.kurz <= a.zahl * .1 && a.voll === a.zahl && a.unten === a.zahl && a.bild[0] > .2 && a.bild[1] < 1.05, text); }
  assert.ok(r.stamm[0] > .2 && r.stamm[1] < .75 && r.leiter > .2, text); assert.ok(r.wahl.length >= 2 && r.wahl.every(Boolean), text);
  assert.deepEqual(problems, []); await close();
});

test('Hunde: sie jagen, was sie sehen; Busch und hoher Platz schuetzen beide Tiere; zahm und keine wirken; niemand steckt fest', opt, async () => {
  const {page, problems, close} = await open(); await hundHin(page);
  const r = await page.evaluate(() => {
    const d = qa.dogs[0], out = {}, still = n => { for (let i = 0; i < n; i++) { qa.run(1); if (d.state === 'froh') return i; } return -1; };
    // Stehen bleiben auf offener Wiese: der Hund sieht es, kommt und begruesst, das Tier bleibt heil.
    qa.here(-70, 185); hundAuf(d, -70, 176, Math.PI); out.offen = still(600); const h = qa.hero(); out.heil = [h.x, h.y, h.z].every(Number.isFinite) && qa.valid(h.x, h.z);
    for (const cat of [false, true]) {
      if (probe().isCat !== cat) qa.act('x'); const name = cat ? 'katze' : 'fuchs';
      // Im Busch, der Hund hat etwas gehoert und sucht genau dort.
      out[name + 'Busch'] = qa.hides.filter(t => t.kind === 'busch' && t.z > 140 && t.x < -50).map(t => { qa.here(t.x, t.z); hundAuf(d, t.x + 9, t.z, -Math.PI / 2, 'horcht'); d.doubt = .7; d.t = .5; d.last = {x: t.x + 1, z: t.z + 2}; return still(900); });
      // Mitten in der Jagd in den Rand des Buschs: er bellt davor, kommt aber nicht hinein.
      out[name + 'Jagd'] = (() => { const t = qa.hides.find(t => t.kind === 'busch' && t.z > 140 && t.x < -50); qa.here(t.x + t.r - .4, t.z); hundAuf(d, t.x + 6, t.z, -Math.PI / 2, 'jagt'); d.knows = true; d.doubt = 1; let nah = 9; const an = still(0); for (let i = 0; i < 900; i++) { qa.run(1); nah = Math.min(nah, Math.hypot(d.x - t.x, d.z - t.z)); if (d.state === 'froh') return [i, nah]; } return [an, nah > t.r - .3]; })();
    }
    // Auf den obersten Ballen.
    { const t = qa.tops.filter(t => t.kind === 'stroh' && t.z > 180 && t.x < -50).sort((a, b) => b.y - a.y)[0]; qa.here(t.x, t.z); Object.assign(qa.hero(), {y: t.y, top: t}); qa.run(5); hundAuf(d, t.x + 6, t.z + 1, -Math.PI / 2, 'jagt'); d.knows = true; d.doubt = 1; out.oben = still(1200); }
    // Zahm jagt keiner, abgestellt ist keiner da.
    qa.dogMode('zahm'); qa.here(-70, 185); hundAuf(d, -70, 176, Math.PI); let jagt = 0; for (let i = 0; i < 400; i++) { qa.run(1); if (d.state === 'jagt') jagt++; } out.zahm = jagt; qa.dogMode('keine'); qa.run(5); out.keine = qa.dogs.every(d => d.far); qa.dogMode('wach');
    // Vier Minuten Streife: nie im Wasser, nie im Haus, nie lange am selben Fleck gefangen.
    const lage = {falsch: 0, fest: 0, sprung: 0}; for (const e of qa.dogs) { let ort = null, steht = 0; for (let k = 0; k < 40; k++) { qa.here(...(() => { for (let i = 0; i < 40; i++) { const x = e.hx + 24 * Math.cos(i * 1.7 + k), z = e.hz + 24 * Math.sin(i * 1.7 + k); if (qa.valid(x, z, .3)) return [x, z]; } return [e.hx, e.hz]; })()); let alt = [e.x, e.z]; for (let i = 0; i < 60; i++) { qa.run(1); if (!qa.valid(e.x, e.z, .1)) lage.falsch++; if (Math.hypot(e.x - alt[0], e.z - alt[1]) > .4) lage.sprung++; alt = [e.x, e.z]; } if (e.stuck > 4) lage.fest++; } }
    out.lage = lage; return out;
  }), text = JSON.stringify(r);
  assert.ok(r.offen > 20 && r.heil, text);
  for (const tier of ['fuchs', 'katze']) { assert.ok(r[tier + 'Busch'].length >= 4 && r[tier + 'Busch'].every(v => v < 0), text); assert.deepEqual(r[tier + 'Jagd'], [-1, true], text); }
  assert.equal(r.oben, -1, text); assert.equal(r.zahm, 0, text); assert.equal(r.keine, true, text); assert.deepEqual(r.lage, {falsch: 0, fest: 0, sprung: 0}, text);
  assert.deepEqual(problems, []); await close();
});

// Kein Bild darf das Tier versetzen: in R23 fiel die Katze beim Abstieg vom Ast und beim Griff an den Stamm oberhalb des Asts in einem
// einzigen Takt bis 1,8 m, glitt auf den Hinterbeinen ueber die Wiese zur Leiter und sank beim Sprung hangaufwaerts in den Boden.
test('Klettern und springen ohne Ruck: kein Takt versetzt das Tier, am Weg zur Leiter geht es, hangaufwaerts sinkt es nicht ein', opt, async () => {
  const {page, problems, close} = await open(); await hundHin(page);
  const r = await page.evaluate(() => {
    qa.dogMode('keine'); const D = Math.hypot, out = {abstieg: 0, griff: 0, leiter: 0, geht: true, sinkt: 0, zahl: 0}; let alt;
    const merke = () => { const q = qa.hero(); alt = [q.x, q.y, q.z]; }, weit = () => { const q = qa.hero(), m = D(q.x - alt[0], q.y - alt[1], q.z - alt[2]); alt = [q.x, q.y, q.z]; return m; }, lauf = (n, f) => { let m = 0; for (let i = 0; i < n; i++) { qa.run(1); m = Math.max(m, weit()); f?.(i); } return m; };
    // Am Telefon nennt der Hinweis den Knopf, sonst die Taste.
    out.hinweis = [false, true].map(t => { const e = document.querySelector('#apHud'); if (e.classList.contains('touch') !== t) document.querySelector('#apTouch').click(); const b = qa.climbs[0]; qa.here(b.x + 8, b.z); for (let w = 0; w < 6.2; w += .3) if ([1.4, 3, 5, 7].every(q => qa.valid(b.x + q * Math.cos(w), b.z + q * Math.sin(w), .25))) { qa.here(b.x + 7 * Math.cos(w), b.z + 7 * Math.sin(w)); break; } qa.keys.add('w'); qa.keys.add('shift'); for (let i = 0; i < 200 && qa.hero().top?.kind !== 'ast'; i++) { if (!qa.hero().trunk) laufZu(b.x, b.z); qa.run(1); } qa.keys.clear(); frame(); return document.querySelector('#apNote').textContent; });
    qa.act('x'); if (!probe().isCat) qa.here(-70, 185), qa.act('x'); if (!probe().isCat) throw Error('keine Katze');
    const auf = t => { qa.here(t.x + 1.45 * Math.cos(t.a), t.z + 1.45 * Math.sin(t.a)); Object.assign(qa.hero(), {y: t.y, top: t.top, h: Math.atan2(Math.cos(t.a), -Math.sin(t.a))}); qa.run(2); return qa.hero().top === t.top; };
    qa.climbs.forEach((t, i) => {
      if (i % 9 || !auf(t)) return; out.zahl++; merke(); qa.act('e'); out.abstieg = Math.max(out.abstieg, lauf(6)); qa.keys.add('w'); out.abstieg = Math.max(out.abstieg, lauf(30)); qa.keys.clear();
      // Aus der Luft an den Stamm, einen Meter ueber dem Ast.
      if (!auf(t)) return; laufZu(t.x, t.z); Object.assign(qa.hero(), {y: t.y + 1.1, air: true, top: null, vy: 0}); merke(); qa.keys.add('w'); let am = false; const m = lauf(40, () => { am ||= !!qa.hero().trunk; }); qa.keys.clear(); if (am) { out.griffe = (out.griffe || 0) + 1; out.griff = Math.max(out.griff, m); }
    });
    { const j = qa.jobs.find(j => j.cat); qa.here(j.x + 1.6, j.z + 1); laufZu(j.x, j.z); merke(); qa.act('e'); const weg = []; out.leiter = lauf(130, i => { if (i < 18) weg.push(qa.hero().up, qa.hero().y - qa.floor(qa.hero().x, qa.hero().z)); }); out.geht = weg.every(v => Math.abs(v) < .02); out.oben = !!qa.hero().perch; if (qa.hero().perch) { qa.act('e'); qa.run(150); } }
    // Hangaufwaerts springen, an Stellen mit 15 bis 35 Grad.
    let n = 0; for (let x = -340; x < 340 && n < 24; x += 17) for (let z = -300; z < 300 && n < 24; z += 13) {
      const a = qa.floor(x, z), gx = (qa.floor(x + 1, z) - a), gz = (qa.floor(x, z + 1) - a), g = D(gx, gz); if (g < .27 || g > .7 || ![0, 1, 2, 3, 4].every(k => qa.valid(x + k * gx / g, z + k * gz / g, .3))) continue;
      n++; qa.here(x, z); laufZu(x + gx, z + gz); qa.keys.add('w'); qa.keys.add('shift'); qa.run(8); qa.act(' '); for (let i = 0; i < 40; i++) { qa.run(1); const q = qa.hero(); out.sinkt = Math.max(out.sinkt, qa.floor(q.x, q.z) - q.y); } qa.keys.clear();
    }
    out.haenge = n; return out;
  }), text = JSON.stringify(r);
  assert.ok(r.zahl > 20 && r.griffe > 10 && r.haenge > 10 && r.oben, text); assert.ok(r.abstieg < .3 && r.griff < .3 && r.leiter < .3, text); assert.ok(r.geht && r.sinkt < .02, text); assert.match(r.hinweis[0], /^Oben auf dem Ast · E springt/, text); assert.match(r.hinweis[1], /^Oben auf dem Ast · «Abstieg» springt/, text);
  assert.deepEqual(problems, []); await close();
});

// Der Wunsch war erst: Hunde, vor denen man sich verstecken muss. Dann: sie sind zu schwer. Der Spieler hier braucht eine Sekunde, bis er
// losrennt. Nur wegrennen reicht dann Nigin meistens, Digi Cat selten. Busch und Spezialfaehigkeit retten beide.
test('Hunde: Spezialfaehigkeit und Versteck retten beide Tiere, auch wer spaet reagiert; scharfe sind schwerer, gemuetliche leichter', opt, async () => {
  const {page, problems, close} = await open(), aus = {};
  for (const [name, art, tier, hunde] of [['rennt', 'gerade', 'fuchs', 'wach'], ['katze', 'gerade', 'katze', 'wach'], ['haken', 'gabe', 'fuchs', 'wach'], ['satz', 'gabe', 'katze', 'wach'], ['busch', 'busch', 'katze', 'wach'], ['oben', 'oben', 'fuchs', 'wach'], ['scharf', 'gerade', 'fuchs', 'scharf'], ['sanft', 'gerade', 'katze', 'sanft']]) aus[name] = await page.evaluate(flucht, {art, tier, hunde, folge: 3, zahl: art === 'gerade' && hunde === 'wach' ? 48 : 16, zoegern: 60, takte: 3600});
  // A dog can still be searching after the 22 s benchmark. Allow a full minute here.
  const text = JSON.stringify(aus), bestaetigt = e => e.sicher;
  // Unresolved cases stay in the denominator. Neither timeouts nor missing spawn points are wins.
  const anteil = e => bestaetigt(e) / (e.sicher + e.erwischt + e.offen);
  for (const e of Object.values(aus)) { assert.equal(e.keinOrt, 0, text);assert.ok(e.isoliert && e.davonDistanz<=e.sicher && bestaetigt(e) + e.erwischt >= 11, text); }
  assert.ok(anteil(aus.rennt) > .5 && anteil(aus.katze) < .5 && anteil(aus.rennt) > anteil(aus.katze) + .2, text); for (const n of ['haken', 'satz', 'busch', 'oben', 'sanft']) assert.ok(anteil(aus[n]) > .8, n + ' ' + text);
  assert.ok(anteil(aus.scharf) < anteil(aus.rennt) - .2, text);
  assert.deepEqual(problems, []); await close();
});

// Die Zahlen im Menue sind keine Verzierung: das Spiel rechnet damit. Hier werden sie in der Bewegung nachgemessen.
test('Talente: gleich viele Punkte fuer beide Tiere, jede Stufe aendert etwas, Tempo, Antritt und Sprung stimmen mit der Anzeige ueberein', opt, async () => {
  const {page, problems, close} = await open(); await hundHin(page);
  const r = await page.evaluate(() => {
    qa.dogMode('keine'); const T = qa.talente, S = a => a.reduce((x, y) => x + y, 0), $ = s => document.querySelector(s), out = {summe: T.base.map(S), gleich: T.base[0].filter((v, k) => v === T.base[1][k]).length, preis: T.perks.map((l, i) => S(l.map(p => p.at ? p.at - T.base[i][p.k] : 0))), stumm: [], falsch: []};
    const zahl = (k, muster) => +$('#werte25').children[k].querySelector('p').firstChild.textContent.match(muster)[1].replace(',', '.');
    const lesen = (i, werte) => { T.set(werte, 99999); if (!probe().dlg) qa.act('p'); $('#tab4').click(); $('#tier25' + i).click(); const l = [zahl(4, /([\d,]+)\u00a0km/) / 3.6, zahl(3, /([\d,]+)\u00a0s/), zahl(7, /([\d,]+)\u00a0m/)]; $('#apGo').click(); return l; };
    for (const i of [0, 1]) {
      if (+probe().isCat !== i) qa.act('x');
      for (const mehr of [0, 3]) {
        const werte = [0, 1].map(() => Array(10).fill(0)); werte[i][3] = werte[i][4] = werte[i][7] = mehr; const [tempo, antritt, hoch] = lesen(i, werte); if (!mehr || i || 1) {
          qa.here(-70, 215); qa.run(20); const b = qa.floor(-70, 215); let h = 0; qa.act(' '); for (let n = 0; n < 60; n++) { qa.run(1); h = Math.max(h, qa.hero().y - b); }
          qa.here(-70, 215); qa.aim(Math.PI); qa.keys.add('w'); qa.run(40); qa.keys.add('shift'); let t = 0, v = 0; while (t < 120 && qa.hero().speed < tempo - .05) { qa.run(1); t++; } for (let n = 0; n < 30; n++) { qa.run(1); v = Math.max(v, qa.hero().speed); } qa.keys.clear(); qa.run(30);
          const soll = [tempo, antritt, hoch], ist = [v, t / 60, h]; if (ist.some((q, n) => Math.abs(q - soll[n]) > [.06, .05, .06][n])) out.falsch.push([i, mehr, soll, ist]);
        }
      }
      // Jeder Druck auf + aendert den Text seines Talents, bis Stufe 10; danach und ohne freie Punkte geschieht nichts.
      T.set(null, 99999); if (!probe().dlg) qa.act('p'); $('#tab4').click(); $('#tier25' + i).click();
      for (let k = 0; k < 10; k++) { const li = $('#werte25').children[k], [weniger, mehr] = li.querySelectorAll('button'), p = li.querySelector('p').firstChild; if (weniger.getAttribute('aria-disabled') !== 'true') out.stumm.push([i, k, 'minus']); let n = 0; const alt = li.querySelector('p').firstChild.textContent; mehr.click(); if (li.querySelector('p').firstChild.textContent === alt) out.stumm.push([i, k]); if (T.level(i, k) !== T.base[i][k] + 1) out.stumm.push([i, k, T.level(i, k)]); while (n++ < 12) mehr.click(); if (T.level(i, k) > 10) out.stumm.push([i, k, 'ueber 10']); while (n-- > -9) weniger.click(); if (T.level(i, k) !== T.base[i][k]) out.stumm.push([i, k, 'zurueck']); }
      // Der Vorschlag verteilt alles, Zuruecknehmen gibt alles zurueck.
      T.set(null, 0); document.querySelector('#tier25' + i).click(); $('#vorschlag25').click(); const nachher = T.free(i), offen = [...document.querySelectorAll('#gaben25 .offen')].length; $('#leer25').click(); (out.vorschlag ??= []).push([nachher, offen, T.free(i)]); $('#apGo').click();
    }
    return out;
  }), text = JSON.stringify(r);
  assert.equal(r.summe[0], r.summe[1], text); assert.equal(r.preis[0], r.preis[1], text); assert.equal(r.gleich, 0, 'die Tiere unterscheiden sich in jedem Talent ' + text);
  assert.deepEqual(r.stumm, [], text); assert.deepEqual(r.falsch, [], text); for (const [rest, offen, frei] of r.vorschlag) assert.ok(rest === 0 && offen >= 2 && frei === 5, text);
  assert.deepEqual(problems, []); await close();
});

test('Talente: Punkte kommen aus dem Spiel, reisen im Spielstand mit; zu viele, falsche und alte Staende', opt, async () => {
  const {page, problems, close} = await open(); await hundHin(page);
  const r = await page.evaluate(async () => {
    qa.dogMode('keine'); const T = qa.talente, out = {start: [T.free(0), T.free(1), document.querySelector('#punkte25').textContent]}, laden = async o => { const {sha256, ...rest} = o; try { return await qa.decode13(new File([await qa.encode8(rest)], 'a.json')); } catch (e) { return e.message; } };
    out.ohne = qa.save13().revision; qa.book[2] = 1; out.falter = T.earned(); qa.book[2] = 30; out.viele = T.earned();
    out.hunde = [0, 1, 3, 6, 10, 15, 99].map(n => { T.set(null, n); return T.earned(); });
    const werte = [[0, 3, 0, 3, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 3, 0, 3]]; T.set(werte, 3); const stand = qa.save13(); out.rev = stand.revision; out.laenge = (await qa.encode8(stand)).length;
    const gut = await laden(stand); out.gut = [gut.talente, gut.flucht, gut.falter];
    const zuViel = werte.map(l => [...l]); zuViel[0][4] = 3; zuViel[0][0] = 4; const hoch = werte.map(l => [...l]); hoch[1][7] = 4; hoch[1][9] = 0;
    out.kaputt = []; for (const v of [{talente: zuViel}, {talente: hoch}, {talente: [werte[0]]}, {talente: [[1], [1]]}, {talente: werte.map(l => l.map(v => v ? 1.5 : 0))}, {talente: werte.map(l => l.map((v, k) => k ? v : -1))}, {talente: 'x'}, {flucht: -1}, {flucht: 1.5}, {flucht: 1e6}, {flucht: undefined}, {talente: werte.map(l => l.map(() => 0)), flucht: 0}]) { const e = await laden({...stand, ...v}); out.kaputt.push(typeof e === 'string' ? 'nein' : 'geladen'); }
    const {talente, flucht, ...alt} = stand; const a = await laden({...alt, revision: 7}); out.alt = [a.revision, a.talente];
    // Ueber den Knopf laden: Talente gelten sofort, ein alter Stand setzt sie zurueck.
    const knopf = async o => { const {sha256, ...rest} = o, dt = new DataTransfer(); dt.items.add(new File([await qa.encode8(rest)], 'a.json')); if (!probe().dlg) qa.act('p'); document.querySelector('#tab3').click(); const f = document.querySelector('#apFile'); f.files = dt.files; f.dispatchEvent(new Event('change')); for (let k = 0; k < 100 && !/übernehmen|laden\?|ersetzen/i.test(document.querySelector('#apLoad').textContent + document.querySelector('#apStatus').textContent); k++) await new Promise(r => setTimeout(r, 20)); document.querySelector('#apLoad').click(); return [T.level(0, 1), T.level(1, 7), T.count()]; };
    T.set(null, 0); out.geladen = await knopf(stand); out.zurueck = await knopf({...alt, revision: 7}); return out;
  }), text = JSON.stringify(r);
  assert.deepEqual(r.start, [5, 5, '5'], text); assert.equal(r.ohne, 3, text); assert.equal(r.falter, 6, text); assert.equal(r.viele, 8, text); assert.deepEqual(r.hunde, [8, 9, 10, 11, 12, 13, 13], text);
  assert.equal(r.rev, 8, text); assert.ok(r.laenge < 2048, text); assert.deepEqual(r.gut, [[[0, 3, 0, 3, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 3, 0, 3]], 3, [0, 0, 30, 0, 0, 0]], text);
  assert.ok(r.kaputt.every(m => m === 'nein'), text); assert.equal(r.alt[0], 7, text); assert.ok(!r.alt[1], text); assert.deepEqual(r.geladen, [9, 10, 3], text); assert.deepEqual(r.zurueck, [6, 7, 0], text);
  assert.deepEqual(problems, []); await close();
});

test('Spezialfaehigkeiten: Haken und Riesensatz mit Pause, freigeschaltete wirken, gesperrte nicht', opt, async () => {
  const {page, problems, close} = await open(); await hundHin(page);
  const r = await page.evaluate(() => {
    const T = qa.talente, W = a => Math.atan2(Math.sin(a), Math.cos(a)), D = Math.hypot, out = {}, [X, Z] = freiesFeld(24), nichts = () => [0, 1].map(() => Array(10).fill(0)), mit = (i, k, n) => { const w = nichts(); w[i][k] = n; return w; };
    const start = (i, werte, n = 50) => { qa.keys.clear(); qa.here(X, Z); qa.run(2); if (+probe().isCat !== i) qa.act('x'); T.set(werte, 9999); qa.aim(Math.PI); qa.keys.add('w'); qa.keys.add('shift'); qa.run(n); }, knopf = () => { frame(); return document.querySelector('#apAct').textContent; };
    qa.dogMode('keine'); start(0, null, 0); out.stand = knopf(); start(0); out.fuchs = knopf(); { const a = Math.atan2(qa.hero().mx, -qa.hero().mz); qa.act('e'); let min = 99; for (let i = 0; i < 9; i++) { qa.run(1); min = Math.min(min, qa.hero().speed); } out.haken = [Math.abs(W(Math.atan2(qa.hero().mx, -qa.hero().mz) - a)), min]; const b = Math.atan2(qa.hero().mx, -qa.hero().mz); qa.run(20); out.danach = Math.abs(W(Math.atan2(qa.hero().mx, -qa.hero().mz) - b)); qa.act('e'); qa.run(9); out.pause = [Math.abs(W(Math.atan2(qa.hero().mx, -qa.hero().mz) - b)), knopf()]; }
    start(1); out.katze = knopf(); { const q = qa.hero(), v = [q.x, q.z]; qa.act('e'); let n = 0, weit = 0; while (n++ < 120 && (n < 3 || qa.hero().air)) { qa.run(1); if (qa.hero().air) weit = D(qa.hero().x - v[0], qa.hero().z - v[1]); } out.satz = weit; }
    // Doppelsprung: nur frei, und nur einmal je Flug.
    out.doppel = [0, 3].map(n => { qa.keys.clear(); if (!probe().isCat) qa.act('x'); T.set(mit(1, 7, n), 9999); qa.here(X, Z); qa.run(20); qa.act(' '); qa.run(18); const a = qa.hero().vy; qa.act(' '); qa.run(2); const b = qa.hero().vy; qa.run(14); const c = qa.hero().vy; qa.act(' '); qa.run(2); const d = qa.hero().vy; qa.run(120); return [b > a + 2, d > c]; });
    // Samtpfoten: im Trab lautlos, im Sprint halb so laut.
    out.samt = [0, 3].map(n => { start(1, mit(1, 9, n)); const s = T.noise(); qa.keys.delete('shift'); qa.run(40); return [T.noise(), s]; });
    // Weiter als 108 m von daheim gibt ein Hund auf: er wohnt jetzt hier.
    qa.dogMode('wach'); const d = Object.assign(qa.dogs[0], {hx: X, hz: Z}), jagt = (dx, dz) => { const q = qa.hero(); hundAuf(d, q.x + dx, q.z + dz, Math.PI, 'jagt'); Object.assign(d, {knows: true, doubt: 1, hot: true, lost: 0}); };
    // Blitzstart: beginnt eine Jagd, rennt Nigin schneller als sonst.
    out.blitz = [0, 3].map(n => { start(0, mit(0, 3, n), 60); const q = qa.hero(); hundAuf(d, q.x, q.z - 14, Math.PI, 'horcht'); d.doubt = 1.2; let v = 0; for (let i = 0; i < 100; i++) { qa.run(1); v = Math.max(v, qa.hero().speed); } return v / T.me().top; });
    // Rempler: der Hund rutscht weg, ohne zu springen, das Herz bleibt.
    out.rempler = [0, 3].map(n => { start(0, mit(0, 1, n), 60); const herz = T.hearts[0]; let ruck = 0, weg = 0; for (let i = 0; i < 50 && T.hearts[0] === herz && !d.slip; i++) { jagt(0, 1); qa.run(1); } let alt = [d.x, d.z]; for (let i = 0; i < 40; i++) { qa.run(1); ruck = Math.max(ruck, D(d.x - alt[0], d.z - alt[1])); weg += D(d.x - alt[0], d.z - alt[1]); alt = [d.x, d.z]; } return [T.hearts[0] - herz, ruck < .3, weg > .8]; });
    // Feine Nase: ein Hund in 50 m steht in der Anzeige.
    out.nase = [0, 4].map(n => { qa.keys.clear(); if (probe().isCat) qa.act('x'); T.set(mit(0, 6, n), 9999); qa.here(d.hx, d.hz); qa.run(2); hundAuf(d, d.hx + 50, d.hz, 0, 'ruht'); for (const e of qa.dogs) if (e !== d) Object.assign(e, {far: true}); frame(); const w = document.querySelector('#wach23'); return w.hidden ? '' : w.textContent.trim(); });
    // Herzen: jeder Fang kostet eines, erst das letzte laesst Falter ziehen. Neun Leben rettet es einmal.
    const fang = () => { const vor = T.hearts[+probe().isCat]; for (let i = 0; i < 90 && T.held() <= 0; i++) { jagt(0, 1); qa.run(1); } const n = T.hearts[+probe().isCat]; for (let i = 0; i < 400 && T.held() > 0; i++) qa.run(1); hundAuf(d, d.hx, d.hz, 0, 'streift'); d.calm = 9; return [vor, n]; };
    out.herzen = [0, 1].map(i => { qa.keys.clear(); if (+probe().isCat !== i) qa.act('x'); T.set(null, 0); qa.here(X, Z); qa.bag().length = 0; for (let k = 0; k < 4; k++) qa.bag().push({...qa.flies[0]}); const l = []; for (let k = 0; k < (i ? 3 : 4); k++) { qa.here(X, Z); l.push(...fang(), qa.bag().length); } return l; });
    if (!probe().isCat) qa.act('x'); T.set(mit(1, 8, 4), 9999); T.hearts[1] = 1; qa.here(X, Z); const e1 = fang(); qa.here(X, Z); out.neun = [e1, fang(), T.me().hearts];
    // Heilen: Ruhe dreimal so schnell wie Laufen.
    qa.dogMode('keine'); T.set(null, 0); T.hearts[1] = 1; qa.here(X, Z); let n = 0; while (T.hearts[1] < 2 && n < 6000) { qa.run(1); n++; } out.heilt = [n / 60, T.me().heal]; return out;
  }), text = JSON.stringify(r);
  assert.equal(r.stand, 'Spur', text); assert.equal(r.fuchs, 'Haken', text); assert.equal(r.katze, 'Satz', text); assert.ok(r.haken[0] > 1.1 && r.haken[0] < 1.4 && r.haken[1] > 12, text); assert.ok(r.danach < .1 && r.pause[0] < .1 && /^Haken \d$/.test(r.pause[1]), text);
  assert.ok(r.satz > 12 && r.satz < 17, text); assert.deepEqual(r.doppel, [[false, false], [true, false]], text); assert.ok(r.samt[0][0] > 5 && r.samt[1][0] === 0 && Math.abs(r.samt[1][1] / r.samt[0][1] - .5) < .1, text);
  assert.ok(r.blitz[0] < 1.01 && r.blitz[1] > 1.1, text); assert.deepEqual(r.rempler[1], [0, true, true], text); assert.equal(r.rempler[0][0], -1, text); assert.equal(r.nase[0], '', text); assert.match(r.nase[1], / 50 m$/, text);
  assert.deepEqual(r.herzen, [[4, 3, 4, 3, 2, 4, 2, 1, 4, 1, 4, 1], [3, 2, 4, 2, 1, 4, 1, 3, 1]], text); assert.deepEqual(r.neun, [[1, 1], [1, 5], 5], text); assert.ok(r.heilt[0] > r.heilt[1] * .3 && r.heilt[0] < r.heilt[1] * 1.05, text);
  assert.deepEqual(problems, []); await close();
});

// Galopp statt schnellem Trab: hinten stossen beide Pfoten kurz nacheinander ab, vorne ebenso, dazwischen fliegt das Tier. Der Rumpf wippt mit.
test('Sprint sieht nach Sprint aus: Galopp mit wippendem Rumpf, Wind und weiter Blick; bei reduzierter Bewegung ohne Wind und Blick', opt, async () => {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const {page, problems, close} = await open({reducedMotion});
    const r = await page.evaluate(() => {
      qa.dogMode('keine'); const out = [];
      for (const cat of [false, true]) {
        if (probe().isCat !== cat) qa.act('x'); qa.here(-70, 215); qa.aim(Math.PI); const ruhe = qa.camera(0).tan; qa.keys.add('w'); const teil = {};
        for (const [name, taste] of [['trab', 0], ['galopp', 1]]) {
          if (taste) qa.keys.add('shift'); qa.run(45); let hinten = 0, schraeg = 0, zahl = 0, luft = 0, hoch = -9, tief = 9, wind = 0;
          for (let i = 0; i < 48; i++) { qa.run(1); const h = qa.hero(), s = h.paws.map(p => p.stance); zahl++; if (s[2] === s[3] && s[0] === s[1]) hinten++; if (s[0] === s[3] && s[1] === s[2]) schraeg++; if (!s.some(Boolean)) luft++; hoch = Math.max(hoch, h.pitch); tief = Math.min(tief, h.pitch); wind = Math.max(wind, qa.talente.wind()); }
          teil[name] = {paar: hinten / zahl, schraeg: schraeg / zahl, luft: luft / zahl, wippt: hoch - tief, wind};
        }
        teil.blick = qa.camera(0).tan / ruhe; qa.keys.clear(); qa.run(40); out.push(teil);
      }
      return out;
    }), text = JSON.stringify([reducedMotion, r]);
    for (const t of r) {
      assert.ok(t.trab.schraeg > .8 && t.galopp.paar > t.galopp.schraeg + .2 && t.galopp.luft > .1 && t.galopp.luft < .45, text); assert.ok(t.galopp.wippt > .1 && t.trab.wippt < .06 && !t.trab.wind, text);
      if (reducedMotion === 'reduce') assert.ok(!t.galopp.wind && Math.abs(t.blick - 1) < 1e-6, text); else assert.ok(t.galopp.wind > 4 && t.blick > 1.12 && t.blick < 1.3, text);
    }
    assert.deepEqual(problems, []); await close();
  }
});

test('Staub: beim Sprint, bei der harten Landung und unter dem rutschenden Hund; bei reduzierter Bewegung keiner', opt, async () => {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const {page, problems, close} = await open({reducedMotion}); await hundHin(page);
    const r = await page.evaluate(() => {
      const meist = n => { let m = 0; for (let i = 0; i < n; i++) { qa.run(1); m = Math.max(m, qa.dust()); } return m; }; qa.dogMode('keine'); qa.here(-70, 185); qa.run(60);
      const out = {ruhe: qa.dust()}; qa.aim(Math.PI); qa.keys.add('w'); out.gehen = (() => { qa.run(1); const h = qa.hero(); h.sneak = true; return meist(30); })(); qa.keys.add('shift'); out.sprint = meist(60); qa.keys.clear(); qa.run(90); out.weg = qa.dust();
      qa.here(-70, 185); qa.run(5); Object.assign(qa.hero(), {y: qa.floor(-70, 185) + 3, air: true, vy: 0}); out.landung = meist(90); qa.run(60);
      qa.dogMode('wach'); const d = qa.dogs[0]; qa.here(-70, 185); hundAuf(d, -70, 178, Math.PI, 'streift'); d.speed = 12; d.skid = true; const vor = qa.dust(); d.state = 'jagt'; d.knows = true; d.doubt = 1; d.t = 0; d.last = {x: -62, z: 178}; out.hund = meist(40); frame(); return out;
    }), text = JSON.stringify([reducedMotion, r]);
    assert.equal(r.ruhe, 0, text); assert.equal(r.weg, 0, text); if (reducedMotion === 'reduce') assert.ok(r.sprint + r.landung + r.hund === 0, text); else assert.ok(r.sprint > 2 && r.landung > 3 && r.hund > 0, text);
    assert.deepEqual(problems, []); await close();
  }
});

test('Schmetterlinge: beide Tiere haschen sie, in Sicherheit kommen sie ins Falterbuch, das Buch reist im Spielstand mit', opt, async () => {
  const {page, problems, close} = await open(); await hundHin(page);
  const r = await page.evaluate(async () => {
    qa.dogMode('keine'); const out = {}, summe = () => qa.book.reduce((a, b) => a + b, 0); let erwartet = 0;
    for (const cat of [false, true]) {
      if (probe().isCat !== cat) qa.act('x'); qa.here(-79, 156); let n = 0; const start = qa.bag().length;
      // Ein einfacher Spieler: dem naechsten Falter nach, springen, sobald der Knopf «Haschen» zeigt.
      qa.keys.clear(); qa.keys.add('w'); for (; n < 60 * 60 && qa.bag().length === start; n++) { const q = qa.hero(), b = qa.flies.filter(b => !(b.gone > 0)).sort((a, c) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(c.x - q.x, c.z - q.z))[0]; laufZu(b.x, b.z); if (!q.air && n % 6 === 0) { frame(); if (document.querySelector('#jumpLabel').textContent === 'Haschen') qa.act(' '); } qa.run(1); }
      qa.keys.clear(); const gefangen = qa.bag().length; erwartet += gefangen; qa.run(90); const vorher = summe(), t = qa.hides.find(t => t.kind === 'busch' && t.z > 140 && t.x < -50); qa.here(t.x, t.z); qa.run(60);
      out[cat ? 'katze' : 'fuchs'] = {sekunden: +(n / 60).toFixed(1), gefangen, offen: vorher, imBuch: summe(), rest: qa.bag().length};
    }
    const stand = qa.save13(), text = await qa.encode8(stand), zurueck = await qa.decode13(new File([text], 'a.json')); out.stand = {rev: stand.revision, falter: stand.falter, zurueck: zurueck.falter, buch: [...qa.book]};
    const kaputt = async f => { try { await qa.decode13(new File([await qa.encode8({...stand, falter: f})], 'a.json')); return 'geladen'; } catch (e) { return e.message; } }; out.kaputt = [await kaputt([1, 2]), await kaputt([-1, 0, 0, 0, 0, 0]), await kaputt([.5, 0, 0, 0, 0, 0]), await kaputt('x')];
    const {falter, ...alt} = stand; try { out.alt = !!(await qa.decode13(new File([await qa.encode8({...alt, revision: 3})], 'a.json'))); } catch (e) { out.alt = e.message; }
    out.erwartet = erwartet; return out;
  }), text = JSON.stringify(r);
  for (const tier of ['fuchs', 'katze']) assert.ok(r[tier].gefangen >= 1 && r[tier].imBuch === r[tier].offen + r[tier].gefangen && r[tier].rest === 0, text);
  assert.equal(r.stand.rev, 7, text); assert.deepEqual(r.stand.falter, r.stand.buch, text); assert.deepEqual(r.stand.zurueck, r.stand.buch, text); assert.ok(r.kaputt.every(m => m !== 'geladen'), text); assert.equal(r.alt, true, text);
  assert.deepEqual(problems, []); await close();
});

// Sinus grosser Zahlen rechnet jeder Grafikchip anders: auf einem Telefon gab das harte Kanten in Wolken und Bergen.
test('Himmel und Boden haengen nicht von der Rechenweise der Grafik ab; der Katzenschwanz ist glatt', opt, async () => {
  const {page, problems, close} = await open();
  const quelle = await page.evaluate(() => document.documentElement.outerHTML), rauschen = quelle.match(/float (hash|noise)\(vec2 p\)\{[^}]*\}/g) || [];
  assert.ok(rauschen.length >= 4 && rauschen.every(f => !/sin\(/.test(f)), rauschen.join('\n'));
  // Dieselbe Formel wie im Shader, in 32 Bit und in 64 Bit: beide muessen Punkt fuer Punkt gleich sein.
  const F = Math.fround, wert = (x, y, r) => { const m = v => r(v - r(121 * Math.floor(r(r(v + .5) / 121)))); let a = m(r(r(r(22 * m(x)) + 1) * m(x))); a = r(a + m(y)); return m(r(r(r(22 * a) + 1) * a)); };
  for (let i = 0; i < 40000; i++) { const x = (i * 37) % 4001 - 2000, y = (i * 53) % 3989 - 1994; assert.equal(wert(x, y, F), wert(x, y, v => v)); }
  // Dicke des Schwanzes von der Wurzel zur Spitze: sie nimmt ab und schwillt nirgends an.
  const dicke = await page.evaluate(() => qa.tail23()); assert.ok(dicke.length > 40, dicke.length); let klein = 9, beule = 0; for (const d of dicke) { klein = Math.min(klein, d); beule = Math.max(beule, d / klein - 1); } assert.ok(beule < .06, 'Beule ' + beule.toFixed(3) + ' ' + dicke.map(d => d.toFixed(3)).join(' '));
  assert.deepEqual(problems, []); await close();
});

test('Automatische Aufloesung: hilft sie nicht, kommt das scharfe Bild zurueck; feste Wahl bleibt fest', opt, async () => {
  const {page, problems, close} = await open({viewport: {width: 1000, height: 600}, hasTouch: false});
  const zeit = (ms, sekunden) => page.evaluate(([ms, s]) => { for (let t = 0; t < s * 1000; t += ms) qa.timeSample(ms); frame(); const r = qa.reportTimes(); return {q: r.quality, breite: document.querySelector('#view').width, art: probe().renderer, art2: r.mode}; }, [ms, sekunden]);
  const waehle = (id, v) => page.evaluate(([id, v]) => { const e = document.querySelector(id); e.value = v; e.dispatchEvent(new Event('change')); }, [id, v]);
  const start = await zeit(16.7, 10); assert.deepEqual([start.q, start.art2, await page.inputValue('#apRes')], [1.25, 'auto', 'auto'], 'fluessig bleibt es beim besten Bild');
  const klein = await zeit(60, 2.2); assert.ok(klein.q < 1 && klein.breite < start.breite * .8, 'langsam: kleiner gezeichnet ' + JSON.stringify(klein));
  const besser = await zeit(16.7, 3); assert.equal(besser.q, klein.q, 'es half, also bleibt es');
  await waehle('#apRes', '1.25'); await waehle('#apRes', 'auto'); assert.equal((await zeit(33.3, 12)).q, 1.25, 'immer 30 Bilder: das scharfe Bild kommt zurueck');
  await waehle('#apRes', '1.25'); for (let k = 0; k < 6; k++) assert.equal((await zeit(60, 1.3)).q, 1.25, 'feste Wahl, auch nicht als Versuch');
  if (webgl) {
    // Drei sehr lange Bilder: Versuch mit der CPU. Er bleibt nur, wenn sie schneller ist, und wird nach zehn Sekunden gegengeprueft.
    assert.equal((await zeit(300, 1.6)).art, 'cpu', 'Versuch'); assert.equal((await zeit(290, 5)).art, 'light', 'half nicht');
    await waehle('#apRenderer', 'light'); await waehle('#apRenderer', 'auto'); assert.equal((await zeit(300, 1.6)).art, 'cpu'); assert.equal((await zeit(30, 6)).art, 'cpu', 'half');
    let gegenprobe = false; for (let k = 0; k < 30 && !gegenprobe; k++) gegenprobe = (await zeit(30, .6)).art === 'light'; assert.ok(gegenprobe, 'Gegenprobe mit WebGL'); assert.equal((await zeit(17, 30)).art, 'light', 'WebGL ist jetzt schnell genug');
    await waehle('#apRenderer', 'full'); assert.equal((await zeit(300, 3)).art, 'full', 'fester Grafikmodus');
  }
  assert.deepEqual(problems, []); await close();
});

test('R26 Nahwarnung, Richtung, Tierwechsel und Erholung', opt, async () => {
 const {page,problems,close}=await open({viewport:{width:375,height:667}}); await hundHin(page);
 try {
  const r=await page.evaluate(()=>{
   const by=id=>document.getElementById(id),out={},[x,z]=freiesFeld(18),[a,b]=qa.dogs,T=qa.talente;
   const dog=(d,dx,dz,state='horcht')=>{
    hundAuf(d,x+dx,z+dz,Math.atan2(-dx,dz),state);
    Object.assign(d,{hx:x,hz:z,doubt:1.1,check:0,hot:false,hold:0,lost:0,look:0});
   };
   qa.here(x,z);qa.aim(0);qa.dogMode('wach');dog(a,0,-1);qa.run(1);
   const n=T.hearts[0];out.start=a.state;qa.run(35);
   out.nah=[a.state,T.hearts[0]===n,T.held()===0,Math.hypot(a.x-x,a.z-z+1)<.01];
   qa.run(45);out.gefangen=T.hearts[0]===n-1;
   by('apMenu').click();by('apRestart').click();by('apRestart').click();
   out.frei=T.held()===0&&T.hearts[0]===n;
   qa.here(x,z);qa.aim(0);qa.dogMode('wach');
   const arrow=()=>by('wachPfeil23').style.transform;
   dog(a,10,0,'jagt');qa.run(1);const rechts=arrow();
   dog(b,-3,0,'jagt');qa.run(1);out.nahe=qa.alarm()===b;
   a.state='ruht';a.doubt=0;a.calm=8;qa.run(1);const links=arrow();
   b.state='ruht';b.doubt=0;b.calm=8;dog(a,10,0,'jagt');qa.run(1);
   out.pfeil=[rechts!==links,rechts===arrow()];
   qa.dogMode('keine');T.set();T.hearts[0]--;T.hearts[1]--;
   const alt=T.hearts.slice();qa.run(60*(T.me().heal-1));qa.act('x');qa.run(60*11);
   out.fremd=T.hearts[1]===alt[1];qa.act('x');qa.run(65);out.eigen=T.hearts[0]===alt[0]+1;
   const v=by('vorlauf26');out.zeiten=[];
   if(v)for(const sec of [0,.5,1]){
    qa.dogMode('wach');v.value=String(sec);v.dispatchEvent(new Event('change'));
    qa.here(x,z);dog(a,0,-3);qa.run(1);
    const full=by('wach23').style.getPropertyValue('--zeit26');
    let k=0;while(a.state==='jagt'&&a.speed===0&&k<150){k++;qa.run(1)}
    out.zeiten.push([k,full,by('wach23').dataset.mood]);
   }
   if(v){
    qa.dogMode('wach');qa.here(x,z);qa.aim(0);dog(a,0,1);qa.run(1);const warn=a.warn26;
    qa.act('x');qa.run(1);out.fest=warn===a.warn26;qa.act('x');
    qa.keys.add('w');qa.keys.add('shift');qa.run(25);qa.keys.clear();
    out.hilfe=[by('ability').classList.contains('jetzt26'),by('wachText23').textContent.includes('Haken')];
    qa.act('e');qa.run(1);out.aus=!by('ability').classList.contains('jetzt26');
    qa.dogMode('wach');qa.here(x,z);T.set();dog(a,126,0,'sucht');a.hot=true;
    qa.run(3);out.weit=[T.count(),T.free(0),T.free(1)];
    a.hot=true;qa.dogMode('keine');qa.run(2);out.weit.push(T.count());
   }
   return out;
  });
  const text=JSON.stringify(r);
  assert.deepEqual(r.nah,['jagt',true,true,true],text);assert.ok(r.gefangen&&r.frei,text);
  assert.ok(r.nahe&&r.pfeil.every(Boolean),text);assert.ok(r.fremd&&r.eigen,text);
  assert.equal(r.zeiten.length,3,text);
  r.zeiten.forEach(([k,full,m],i)=>{assert.ok(Math.abs(k-(51+30*i))<=1,text);assert.equal(full,'100%',text);assert.equal(m,'rot',text)});
  assert.ok(r.fest&&r.hilfe.every(Boolean)&&r.aus,text);assert.deepEqual(r.weit,[1,6,6,1],text);assert.deepEqual(problems,[]);
 } finally {await close()}
});

test('R27 Bilanz, Sofortgutschrift und konkurrierende Hunde',opt,async()=>{
 const {page,problems,close}=await open({viewport:{width:375,height:667}});
 try{
  await hundHin(page);
  const r=await page.evaluate(()=>{
   const [x,z]=freiesFeld(18),[a,b]=qa.dogs,T=qa.talente,out={},by=id=>document.getElementById(id);
   const reset=()=>{qa.here(x,z);qa.dogMode('wach');T.set()};
   const put=(d,dx,state,t=5)=>Object.assign(hundAuf(d,x+dx,z,-Math.PI/2,state),{hx:x,hz:z,far:false,hot:true,t,check:0,hold:0,lost:0});
   reset();put(a,6,'bellt',0);qa.run(1);
   out.now=[a.state,T.count(),T.free(0),T.free(1),by('punkte25').textContent,a.ende27?.art];
   qa.dogMode('keine');qa.run(2);
   by('apMenu').click();by('tab4').click();out.fox=by('bilanz27')?.textContent;
   out.fit=by('sheet4').scrollWidth<=by('sheet4').clientWidth+1;
   by('tier251').click();out.cat=by('bilanz27')?.textContent;by('apGo').click();
   reset();put(a,130,'sucht');put(b,131,'jagt');qa.run(2);
   out.two=[T.count(),a.ende27?.art,b.ende27?.art,a.ende27?.hund!==b.ende27?.hund];
   reset();put(a,2,'jagt').warn26=1;put(b,4,'jagt').warn26=0;
   out.urgent=qa.alarm()===b;qa.run(1);out.red=by('wach23').dataset.mood;
   reset();put(a,6,'bellt');qa.run(1);out.bark=by('wachText23').textContent;
   qa.dogMode('keine');out.clear=qa.dogs.every(d=>d.far&&!d.hot)&&qa.alarm()===null;
   out.group=[];
   for(const [c,e,state,t] of [[a,b,'bellt',.04],[b,a,'sucht',0],[a,b,'sucht',0],[b,a,'bellt',0]]){
    by('apMenu').click();by('apRestart').click();by('apRestart').click();
    reset();Object.assign(put(c,.6,'jagt'),{hold:1,knows:true,doubt:1});put(e,6,state,t);qa.run(5);
    out.group.push([c.ende27?.art,e.ende27?.art||null,T.count(),T.held()>0])
   }
   by('apMenu').click();by('apRestart').click();by('apRestart').click();
   by('apMenu').click();by('tab4').click();out.clean=by('bilanz27')?.textContent;
   return out
  });
  assert.deepEqual(r.now,['heim',1,6,6,'6','heim'],JSON.stringify(r));
  assert.match(r.fox,/Nigin · 1 abgehängt · 0 Mal/);assert.match(r.cat,/Digi Cat · 0 abgehängt · 0 Mal/);
  assert.ok(r.fit);assert.deepEqual(r.two,[2,'distanz','distanz',true]);
  assert.ok(r.urgent&&r.clear);assert.equal(r.red,'rot');assert.match(r.bark,/ bellt/);
  for(const row of r.group)assert.deepEqual(row,['fang',null,0,true]);
  assert.match(r.clean,/Nigin · 0 abgehängt · 0 Mal/);
  assert.deepEqual(problems,[]);
 }finally{await close()}
});
