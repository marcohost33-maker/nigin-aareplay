// Messungen in der laufenden Spieldatei. Der Browsertest nutzt sie mit kleinen Reihen, von Hand geht es ausfuehrlich:
//   node tests/messen.mjs gang [wenden|halten|springen] [von] [bis] [katze|fuchs]   Pfoten am Boden, Folgen von bis bis-1
//   node tests/messen.mjs sicht                                                     freie Sicht auf das Tier an den drei Hochsitzen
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

// Laeuft im Browser. Zufaellige Steuerfolgen von je 150 Takten auf sechs freien Feldern von eben bis steil.
// Alle Lagen stammen aus dem gezeichneten Netz, nicht aus den Angaben des Schrittplaners. Ein Kontaktpaar ist dieselbe
// tragende Pfote in zwei Takten nacheinander; gemessen wird der waagrechte Weg der Sohle. `nah` zaehlt unabhaengig von
// der Kontaktlogik jede Pfote, deren Sohle in beiden Takten unter 1 cm Hoehe ist; `landung` ist derselbe Weg vom letzten
// Takt in der Luft zum ersten am Boden, in dem der ganze Koerper noch fliegt. `spaltMm` ist die Hoehe tragender Sohlen ueber
// dem Boden, `ruck` die Aenderung des senkrechten Rumpfausgleichs je Takt (nur Katze).
export function gang({art = 'wenden', von, bis, tier = 'katze'}) {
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
  const orte = [0, .1, .25, .45, .7, .95].map(q => felder[Math.floor((felder.length - 1) * q)]);
  // Fuchs: die vier Pfoten sind die letzten festen Koerper vor Beinen (4 x 6 x 12 x 9 Ecken) und Schwanz (6 x 16 x 13).
  const ecken = 270, ende = tier === 'fuchs' ? qa.fox.vertexCount - 4 * 6 * 12 * 9 - 6 * 16 * 13 : 0;
  const sohlen = netz => tier === 'katze' ? qa.soleLists : [0, 1, 2, 3].map(i => {
    const a = (ende - (4 - i) * ecken) * 9, liste = []; let tief = 1e9;
    for (let k = a; k < a + ecken * 9; k += 9) tief = Math.min(tief, netz[k + 1]);
    for (let k = a; k < a + ecken * 9; k += 9) if (netz[k + 1] < tief + .05) liste.push(k);
    return liste;
  });
  if (probe().isCat !== (tier === 'katze')) qa.act('x');
  const spalt = [], ruck = [], landung = []; let vorher = null;
  const kontakt = [], nah = [], stand = [0, 0, 0, 0, 0]; let takte = 0, luft = 0, laengste = 0, beine = 0, gestreckt = 0, bein = 0;
  for (let folge = von; folge < bis; folge++) {
    const r = zufall(folge * 7919 + 17), ort = orte[folge % 6];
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
      const netz = qa.mesh(), bericht = probe().contactReport;
      const jetzt = sohlen(netz).map((liste, i) => {
        let x = 0, z = 0, hoch = 1e9; for (const o of liste) { x += netz[o]; z += netz[o + 2]; hoch = Math.min(hoch, netz[o + 1] - qa.height(netz[o], netz[o + 2])); }
        return {x: x / liste.length, z: z / liste.length, hoch, steht: !h.air && (h.paws ? h.paws[i].stance : hoch < .004)};
      });
      if (!h.air) for (const p of jetzt) if (p.steht) spalt.push(p.hoch * 1000);
      if (tier === 'katze') { if (h.air) vorher = null; else { if (vorher !== null) ruck.push(Math.abs(bericht.shift - vorher) * 1000); vorher = bericht.shift; } }
      if (!h.air) { const n = jetzt.filter(p => p.steht).length; stand[n]++; luft = n ? 0 : luft + 1; laengste = Math.max(laengste, luft); } else luft = 0;
      if (tier === 'katze' && h.paws && !h.air) h.paws.forEach((p, i) => {
        if (!jetzt[i].steht) return;
        const c = Math.cos(h.h), s = Math.sin(h.h), boden = Math.max(-.055, Math.min(.055, (qa.height(h.x + (p.x * c - p.z * s) * 1.63, h.z + (p.x * s + p.z * c) * 1.63) - h.y) / 1.63));
        const l = Math.hypot(p.x - (i % 2 ? .145 : -.145), .35 - (h.sneak ? .075 : 0) - boden, p.z - (i < 2 ? -.3 : .3)); beine++; bein = Math.max(bein, l); if (l > .4601) gestreckt++;
      });
      if (alt) jetzt.forEach((p, i) => {
        const weg = Math.hypot(p.x - alt[i].x, p.z - alt[i].z) * 1000;
        if (p.steht && alt[i].steht) kontakt.push(weg); if (!h.air && p.hoch < .01 && alt[i].hoch < .01) (alt.luft ? landung : nah).push(weg);
      });
      alt = jetzt; alt.luft = h.air;
    }
  }
  qa.keys.clear();
  const zahl = a => ({paare: a.length, ueber10mm: a.filter(v => v > 10).length, ueber100mm: a.filter(v => v > 100).length, maxMm: +a.reduce((m, v) => Math.max(m, v), 0).toFixed(1), summeMm: Math.round(a.reduce((m, v) => m + v, 0))});
  const lage = (a, ...q) => { a.sort((x, y) => x - y); return q.map(v => +(a[Math.floor((a.length - 1) * v)] ?? 0).toFixed(1)); };
  return {takte, tier, kontakt: zahl(kontakt), nah: zahl(nah), landung: zahl(landung), spaltMm: lage(spalt, 0, .01, .5, .99, 1), ruckMm: lage(ruck, .5, .95, .99, 1), tragendePfoten: stand, laengsteLuftphase: laengste, standbeine: beine, ueberstreckt: gestreckt, laengstesBein: +bein.toFixed(3)};
}

// Laeuft im Browser. Strahlen vom Auge zu 24 Netzpunkten der Katze gegen Laub, Holz und Gelaende der Welt.
// `ausgeblendet` (ab R18) ist dieselbe Formel, mit der Shader und CPU-Ansicht den Sichtkorridor freihalten.
export function sicht({blicke = 24, neigungen = [.06, .215, .5, .9], stufen = '1234'}) {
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
        if ((m === 2 || m === 10) && qa.faded18?.(e[0] + d[0] * s, e[1] + d[1] * s, e[2] + d[2] * s, m === 10) > .5) continue;
        return true;
      }
    }
    return false;
  };
  const neigen = v => { for (let i = 0; i < 400 && Math.abs(probe().pitch - v) > .03; i++) { qa.keys.clear(); qa.keys.add(probe().pitch < v ? 'arrowdown' : 'arrowup'); qa.run(1); } qa.keys.clear(); };
  if (!probe().isCat) qa.act('x');
  const aus = [];
  for (const j of qa.jobs.filter(q => q.cat)) {
    qa.here(j.x, j.z); qa.aim(0); qa.act('e'); qa.run(130);
    const e = {oben: !!probe().hero.perch, einstellungen: 0, blind: 0, unterHalb: 0, sichtbar: 0, kleinsterAbstand: 99}; aus.push(e);
    for (const n of neigungen) { neigen(n); for (const z of stufen) { qa.act(z); for (let k = 0; k < blicke; k++) {
      qa.aim(k * 2 * Math.PI / blicke); const cam = qa.camera(0), netz = qa.mesh(), schritt = Math.floor(probe().bytes / 36 / 24); let frei = 0;
      for (let q = 0; q < 24; q++) { const o = q * schritt * 9; if (!verdeckt(cam.ey, [netz[o], netz[o + 1], netz[o + 2]])) frei++; }
      e.einstellungen++; e.sichtbar += frei / 24; if (frei <= 2) e.blind++; if (frei < 12) e.unterHalb++;
      e.kleinsterAbstand = Math.min(e.kleinsterAbstand, Math.hypot(...cam.ey.map((v, i) => v - cam.tgt[i])));
    } } }
    e.sichtbar = +(e.sichtbar / e.einstellungen).toFixed(3); e.kleinsterAbstand = +e.kleinsterAbstand.toFixed(2);
  }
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

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [was = 'gang', art = 'wenden', von = '64', bis = '128', tier = 'katze'] = process.argv.slice(2);
  if (!['gang', 'sicht', 'gelaende'].includes(was) || was === 'gang' && (!['wenden', 'halten', 'springen'].includes(art) || !['katze', 'fuchs'].includes(tier))) throw Error('Aufruf: messen.mjs gang [wenden|halten|springen] [von] [bis] [katze|fuchs]  oder  messen.mjs sicht  oder  messen.mjs gelaende [raster]');
  const browser = await starten(createRequire(import.meta.url)('playwright'));
  const page = await browser.newPage({viewport: {width: 640, height: 400}});
  await page.addInitScript(vorbereiten); await page.goto(FILE);
  console.log(JSON.stringify(was === 'gang' ? await page.evaluate(gang, {art, von: +von, bis: +bis, tier}) : was === 'sicht' ? await page.evaluate(sicht, {}) : await page.evaluate(gelaende, {raster: +art || 30}), null, 1));
  await browser.close();
}
