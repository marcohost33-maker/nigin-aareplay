// Browsertest an der echten Spieldatei:  node --test tests/browser.test.mjs   (braucht das Paket "playwright")
// Laeuft mit Software-Rendering und ersetzt keinen Test auf echten Geraeten.
import test, {after, before} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {ARGS, FILE, gang, sicht, vorbereiten} from './messen.mjs';

let chromium; try { ({chromium} = createRequire(import.meta.url)('playwright')); } catch { /* unten gemeldet */ }
if (!chromium && process.env.CI) throw Error('playwright fehlt');
const opt = {skip: chromium ? false : 'playwright nicht installiert', timeout: 240_000};
let browser;
before(async () => { browser = await chromium?.launch({args: ARGS}); });
after(() => browser?.close());

async function open() {
  const context = await browser.newContext({viewport: {width: 640, height: 400}, hasTouch: true}), page = await context.newPage(), problems = [];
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
  for (const mode of ['light', 'full', 'cpu']) {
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

test('Standpfoten der Katze bleiben beim Wenden, Halten und Springen liegen', opt, async () => {
  const {page, problems, close} = await open();
  for (const [art, mindestens] of [['wenden', 1.2], ['halten', 1.8], ['springen', .3]]) {
    const m = await page.evaluate(gang, {art, von: 200, bis: 212}), text = art + ' ' + JSON.stringify(m), amBoden = m.tragendePfoten.reduce((a, b) => a + b, 0);
    assert.ok(m.kontakt.maxMm < 12, text); assert.equal(m.kontakt.ueber100mm, 0, text);
    // Ohne diese Schranken liesse sich die Messung durch dauerndes Anheben bestehen.
    assert.ok(m.kontakt.paare > m.takte * mindestens, text); assert.ok(m.tragendePfoten[0] < amBoden * .09 && m.laengsteLuftphase <= 7, text);
    assert.ok(m.nah.ueber100mm < m.nah.paare * .02, text); assert.ok(m.ueberstreckt < m.standbeine * .005 && m.laengstesBein < .5, text);
  }
  assert.deepEqual(problems, []); await close();
});

test('Hochsitz: Katze aus jeder Richtung sichtbar, Kamera ohne Sprung, alle Grafikmodi', opt, async () => {
  const {page, problems, close} = await open();
  const orte = await page.evaluate(sicht, {blicke: 12, neigungen: [.06, .215, .9], stufen: '14'});
  assert.equal(orte.length, 3);
  for (const o of orte) { assert.ok(o.oben, JSON.stringify(o)); assert.equal(o.unterHalb, 0, JSON.stringify(o)); assert.ok(o.sichtbar > .8 && o.kleinsterAbstand > 2.5, JSON.stringify(o)); }
  const sprung = await page.evaluate(() => {
    let max = 0;
    for (const j of qa.jobs.filter(q => q.cat)) for (const yaw of [0, 1.57, 3.14, -1.57]) for (const weg of ['e', ' ']) {
      qa.here(j.x, j.z); qa.aim(yaw); let alt = null;
      const lauf = n => { for (let i = 0; i < n; i++) { qa.run(1); const c = qa.camera(1 / 60), e = c.ey.map((v, k) => v - c.tgt[k]); if (alt) max = Math.max(max, Math.hypot(...e.map((v, k) => v - alt[k]))); alt = e; } };
      lauf(1); alt = null; lauf(60); qa.act('e'); lauf(180); qa.act(weg); lauf(180);
    }
    return max;
  });
  assert.ok(sprung < 1, 'groesster Kamerasprung je Takt ' + sprung + ' m');
  for (const mode of ['light', 'full', 'cpu']) assert.equal(await page.evaluate(m => {
    const el = document.querySelector('#apRenderer'); el.value = m; el.dispatchEvent(new Event('change'));
    const j = qa.jobs.find(q => q.cat); qa.here(j.x, j.z); qa.aim(2); qa.act('e'); qa.run(130); for (let i = 0; i < 8; i++) frame(); return probe().renderer;
  }, mode), mode);
  assert.deepEqual(problems, []); await close();
});

test('Tasten umbelegen, tauschen und zuruecksetzen', opt, async () => {
  const {page, problems, close} = await open();
  const klick = s => page.evaluate(s => document.querySelector(s).click(), s), lage = () => page.evaluate(() => { const p = probe(); return {x: p.hero.x, z: p.hero.z, air: p.air, cat: p.isCat, dlg: p.dlg}; });
  const run = n => page.evaluate(n => qa.run(n), n), hinweis = () => page.textContent('#keyNote18');
  await page.keyboard.press('p'); await klick('#tab1'); await klick('[data-key=space]');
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
