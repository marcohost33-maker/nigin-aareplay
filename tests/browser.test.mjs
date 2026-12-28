// Browsertest an der echten Spieldatei:  node --test tests/browser.test.mjs   (braucht das Paket "playwright")
// AARE_BROWSER=firefox oder webkit waehlt einen anderen Browser. Ohne WebGL prueft der Lauf dort den Rueckfall auf die CPU.
// Laeuft mit Software-Rendering und ersetzt keinen Test auf echten Geraeten.
import test, {after, before} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {BROWSER, FILE, gang, gelaende, sicht, starten, vorbereiten} from './messen.mjs';

let playwright; try { playwright = createRequire(import.meta.url)('playwright'); } catch { /* unten gemeldet */ }
if (!playwright && process.env.CI) throw Error('playwright fehlt');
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
    if (tier === 'katze') assert.ok(m.ueberstreckt < m.standbeine * .005 && m.laengstesBein < .5, text);
  }
  assert.deepEqual(problems, []); await close();
});

test('Schleichen ist ein Schritt in Lateralsequenz mit zwei bis drei tragenden Pfoten', opt, async () => {
  const {page, problems, close} = await open();
  for (const cat of [false, true]) {
    const r = await page.evaluate(cat => {
      if (probe().isCat !== cat) qa.act('x'); const h = probe().hero, p = qa.world13().places[0]; qa.here(p.x, p.z);
      qa.aim(0); probe().hero.sneak = true; qa.keys.add('w'); qa.run(90); const folge = [], stand = []; let alt = null;
      for (let n = 0; n < 100; n++) { qa.run(1); const s = probe().hero.paws.map(q => q.stance); if (alt) s.forEach((v, i) => { if (v && !alt[i]) folge.push(i); }); stand.push(s.filter(Boolean).length); alt = s; }
      qa.keys.clear(); return {folge, wenig: Math.min(...stand), schnitt: stand.reduce((a, b) => a + b) / stand.length, v: probe().hero.speed};
    }, cat), text = JSON.stringify(r);
    // Pfoten: 0 vorne links, 1 vorne rechts, 2 hinten links, 3 hinten rechts. Auf jede hintere folgt die vordere derselben Seite.
    assert.ok(r.folge.length >= 6, text); r.folge.slice(1).forEach((q, k) => assert.equal(q, {2: 0, 0: 3, 3: 1, 1: 2}[r.folge[k]], text));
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
  assert.ok(Object.keys(anfang).length === 21 && Object.values(anfang).every(Boolean), 'jede Aktion zeigt ihre Taste');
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
  await page.keyboard.down('Meta'); await page.keyboard.up('Meta'); const c = await lage(); await run(10); assert.equal((await lage()).z, c.z, 'Cmd loest gehaltene Tasten'); await page.keyboard.up('ArrowUp');
  // Komma wird mit Umschalt zum Strichpunkt; die gewaehlte Taste muss beim Sprinten trotzdem gelten.
  await page.keyboard.press('p'); await klick('#keysReset18'); await klick('[data-key=w]'); await page.keyboard.press('Comma'); await klick('#apGo');
  const k0 = await lage(); await page.keyboard.down('Shift'); await page.keyboard.down('Comma'); await run(20); const k1 = await lage(); assert.ok(Math.hypot(k0.x - k1.x, k0.z - k1.z) > .5, 'Komma laeuft auch mit Umschalt');
  await page.keyboard.up('Shift'); await page.keyboard.up('Comma'); await run(30); const k2 = await lage(); await run(10); assert.equal((await lage()).z, k2.z, 'losgelassen steht das Tier');
  await page.keyboard.press('p'); await klick('#keysReset18'); await klick('#apGo');
  await page.keyboard.press('x'); assert.equal((await lage()).cat, false, 'Standard wieder da');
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
  const alle = [...(dlg || document.querySelector('#apHud')).querySelectorAll('button,select,input,summary')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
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
    for (const i of [0, 1, 2]) { await page.evaluate(i => { document.querySelector('#tab' + i).click(); document.querySelectorAll('dialog[open] details').forEach(d => { d.open = true; }); }, i); await pruefe('Reiter ' + i); }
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
    await page.waitForFunction(() => probe().glLost && probe().dlg);
    await page.evaluate(() => { frame(); verlust.restoreContext(); });
    await page.waitForFunction(() => { frame(); return !probe().glLost; });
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
