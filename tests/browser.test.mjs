// Kurzer Rauchtest im echten Browser:  node --test tests/browser.test.mjs   (braucht das Paket "playwright")
// Laeuft mit Software-Rendering und ersetzt keinen Test auf echten Geraeten.
import test, {after, before} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {GAME, ROOT} from '../tools/pruefen.mjs';

let chromium; try { ({chromium} = createRequire(import.meta.url)('playwright')); } catch { /* unten gemeldet */ }
if (!chromium && process.env.CI) throw Error('playwright fehlt');
const opt = {skip: chromium ? false : 'playwright nicht installiert', timeout: 240_000};
const FILE = pathToFileURL(process.env.AARE_FILE || join(ROOT, GAME)).href;
let browser;
before(async () => { browser = await chromium?.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}); });
after(() => browser?.close());

// Das Spiel zeichnet nur auf Anforderung (frame), damit der Lauf auf langsamen Rechnern gleich ablaeuft.
async function open() {
  const context = await browser.newContext({viewport: {width: 640, height: 400}, hasTouch: true}), page = await context.newPage(), problems = [];
  page.setDefaultTimeout(180_000);
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) problems.push('Netz: ' + r.url()); });
  await page.addInitScript(() => {
    window.__AP_TEST__ = true; let now = 0;
    window.requestAnimationFrame = f => { if (f.name === 'render') window.tick = f; return 1; };
    window.frame = () => window.tick(now += 16.667);
  });
  await page.goto(FILE);
  return {page, problems, close: () => context.close()};
}

test('Spiel startet, zeichnet mit WebGL und auf der CPU, ohne Fehler und ohne Netz', opt, async () => {
  const {page, problems, close} = await open();
  assert.equal(await page.evaluate(() => typeof qa === 'object' && typeof tick === 'function' && document.querySelector('#apProblem').hidden), true, 'Start');
  for (const mode of ['light', 'cpu']) {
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
