// Prueft den Schrittplaner und den Sichtkorridor direkt aus quelle/, nicht an einer Kopie.
//   node tests/module/test_schritt.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const quelle = f => readFileSync(new URL('../../quelle/' + f, import.meta.url), 'utf8');
const TAU = 2 * Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const src = quelle('stride.js');
const {planPaws, pawStands, pawPhase, homeX, homeZ, GAIT18, FOX19} = new Function('PI', 'TAU', 'clamp', 'lerp', 'wrap', 'sole23', 'deep23', 'logAt',
  quelle('sohle32.js') + src.slice(src.indexOf('// Each foot has a fixed-step')) + '\nreturn {planPaws,pawStands,pawPhase,homeX,homeZ,GAIT18,FOX19}')(Math.PI, TAU, clamp, lerp, wrap, () => 0, () => 0, () => undefined);

const neu = (h = 0, gait = GAIT18) => ({gait, x: 0, y: 0, z: 0, h, vx: 0, vz: 0, speed: 0, phase: 0, air: false, sneak: false, perch: null, climbing: false});
// Wie move() in quelle/ap.js: Geschwindigkeit sofort, Rumpf mit begrenzter Drehrate.
function takt(p, dir, speed) {
  p.vx = Math.sin(dir) * speed; p.vz = -Math.cos(dir) * speed; p.speed = speed;
  p.x += p.vx / 60; p.z += p.vz / 60;
  if (speed > .05) {
    const max = p.gait.rate(speed) / 60; p.turn = clamp(wrap(dir - p.h), -max, max); p.h = wrap(p.h + p.turn);
    p.phase = (p.phase + TAU / 60 * Math.min(4.9, speed / 1.12)) % TAU;
  }
  planPaws(p);
}
const zufall = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// 1. Eine Standpfote liegt fest, solange sie traegt. Eine freie Pfote bewegt sich hoechstens um
//    ihren Schrittdeckel plus Weg und Drehung des Rumpfs in diesem Takt. Gilt fuer Katze und Fuchs.
let bericht = '';
for (const [name, g] of [['Katze', GAIT18], ['Fuchs', FOX19]]) {
let paare = 0, takte = 0, ohne = 0, luft = 0, laengste = 0; const arm = Math.hypot(g.half + g.outer, Math.max(-g.front, g.hind) + g.along) * g.sc;
for (let seed = 0; seed < 120; seed++) {
  const r = zufall(seed + 9001), p = neu(r() * 6, g); let dir = p.h, speed = 4.05, alt = null;
  for (let n = 0; n < 240; n++) {
    if (r() < .05) dir = wrap(dir + (r() - .5) * 6.28);
    if (r() < .04) speed = [0, 1.52, 4.05, 7.6, 11, 11 * r()][Math.floor(r() * 6)];
    const t0 = p.paws?.map(q => q.t), stand0 = p.walkMix || 0, h0 = p.h;
    takt(p, dir, speed); takte++;
    // Beim Wechsel zwischen Schritt und Trab laeuft keine Beinuhr rueckwaerts.
    if (t0 && speed > .05 && p.walkMix !== stand0) p.paws.forEach((q, i) => { const d = (q.t - t0[i] + 1) % 1; assert.ok(d < .5, `Beinuhr ${name} ${i} rueckwaerts: ${d}`); });
    const jetzt = p.paws.map((f, i) => ({x: f.wx, z: f.wz, s: pawStands(p, i), lx: f.x, lz: f.z}));
    for (const [i, f] of jetzt.entries()) {
      const side = i % 2 ? 1 : -1, home = homeZ(g, i);
      assert.ok(Math.abs(f.lz - home) <= g.along + g.slack + .001 && f.lx * side > g.half - g.inner - g.slack - .011 && f.lx * side < g.half + g.outer + g.slack + .011, `Reichweite Pfote ${i}: ${f.lx} ${f.lz}`);
      if (!alt) continue;
      const weg = Math.hypot(f.x - alt[i].x, f.z - alt[i].z);
      if (f.s && alt[i].s) { paare++; assert.equal(weg, 0, `Standpfote ${i} bewegt sich (Folge ${seed}, Takt ${n})`); }
      else assert.ok(weg < g.step + .127 + Math.abs(wrap(p.h - h0)) * arm, `freie Pfote ${i} springt ${weg.toFixed(3)} m`);
    }
    if (jetzt.some(f => f.s)) luft = 0; else { ohne++; laengste = Math.max(laengste, ++luft); }
    alt = jetzt;
  }
}
assert.ok(paare > takte * 1.2, name + ' genug Bodenkontakt: ' + paare / takte);
assert.ok(ohne < takte * .1 && laengste <= 8, `ohne Bodenkontakt ${ohne}/${takte}, laengste ${laengste}`);
bericht += `${name}: ${paare} Kontaktpaare, ${ohne} von ${takte} Takten ohne Bodenkontakt, laengste Phase ${laengste}. `;
}

// 2. Halten: alle Pfoten kommen in hoechstens drei Schrittdauern (Katze 24, Fuchs 27 Takte) in die Grundstellung.
for (const g of [GAIT18, FOX19]) for (const speed of [1.52, 4.05, 7.6, 11]) for (let vor = 30; vor < 90; vor++) {
  const p = neu(0, g); for (let n = 0; n < vor; n++) takt(p, 0, speed);
  for (let n = 0; n < 3 * g.settle; n++) takt(p, 0, 0);
  p.paws.forEach((f, i) => assert.ok(f.stance && Math.hypot(f.x - homeX(g, i), f.z - homeZ(g, i)) <= g.near + .0001, `Grundstellung ${speed} ${vor} ${i}`));
}
// 3. Links und rechts sind gleichwertig: gespiegelte Eingabe, gespiegelte Pfoten (Trab ist diagonal, darum halber Takt Versatz).
for (const g of [GAIT18, FOX19]) {
  const a = neu(0, g), b = neu(0, g); b.phase = Math.PI;
  for (let n = 0; n < 200; n++) {
    const dir = n < 60 ? 0 : n < 120 ? 2.4 : .4; takt(a, dir, 4.05); takt(b, -dir, 4.05);
    if (n > 1) a.paws.forEach((f, i) => { const g = b.paws[i ^ 1]; assert.ok(Math.abs(f.x + g.x) < 1e-6 && Math.abs(f.z - g.z) < 1e-6 && f.stance === g.stance, `Spiegelung Takt ${n} Pfote ${i}`); });
  }
}

// 4. Sichtkorridor: Mitte frei, daneben und hinter dem Tier unveraendert, beide Formeln gleich aufgebaut.
const {veil18, faded18} = new Function('clamp', 'r94bTrees', 'apWood', 'apTrees', 'hides23', 'r94bSurface', 'XA31', quelle('sicht18.js') + '\nreturn {veil18,faded18}')(clamp, [], [], [], [], () => 0, {home: {x: 0, z: 0, Y: 0}});
Object.assign(veil18, {leaves: 1, bark: 0, x: 0, y: 1, z: 0, ex: 0, ey: 3, ez: 6});
assert.equal(faded18(0, 2, 3, false), 1); assert.equal(faded18(3, 2, 3, false), 0); assert.equal(faded18(0, 1, -1, false), 0);
assert.equal(faded18(0, 2, 3, true), 0, 'Stamm bleibt ausserhalb der Hochsitze'); assert.equal(faded18(0, .4, .4, false), 0, 'niedrige Pflanzen bleiben');
veil18.leaves = 0; assert.equal(faded18(0, 2, 3, false), 0);
console.log('Schrittplaner und Sicht OK. ' + bericht);
