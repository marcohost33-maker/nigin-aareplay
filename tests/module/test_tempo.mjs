// Prueft die automatische Aufloesung direkt aus quelle/tempo22.js an nachgebildeten Geraeten.
//   node tests/module/test_tempo.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src = readFileSync(new URL('../../quelle/tempo22.js', import.meta.url), 'utf8');
const pacer22 = new Function(src.slice(0, src.indexOf('let pace22=')) + '\nreturn pacer22')();
const zufall = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// fest: Millisekunden je Bild, die nicht an der Aufloesung haengen. pix: Anteil, der mit der Bildflaeche waechst (bei q = 1).
// cpu: Zeit der CPU-Ansicht. last(t): Schwankung ueber die Zeit. start(t): Mindestdauer am Anfang. Danach wartet jedes Bild auf den Bildschirm.
function lauf(g, {dauer = 600, seed = 1, top = 1.05, floor = .5, res = true, cpu = true} = {}) {
  const r = zufall(seed), p = pacer22(), wechsel = [], zeit = []; let q = top, soft = false, t = 0, flaeche = 0, unscharf = 0, spaet = 0;
  while (t < dauer) {
    const last = g.last?.(t) ?? 1;
    let ms = Math.max(soft ? g.cpu * last : (g.fest + g.pix * q * q) * last, g.start?.(t) ?? 0) * (.96 + .08 * r()) + (r() < .003 ? 60 + 120 * r() : 0);
    const bild = 1000 / (g.hz ?? 60); ms = Math.max(1, Math.ceil(ms / bild - .02)) * bild * (.985 + .03 * r());
    t += ms / 1000; flaeche += q * q * ms; if (q < top - .01) unscharf += ms; if (ms > 29) spaet += ms; if (t > dauer - 60) zeit.push(ms);
    const neu = p.add(ms, {q, top, floor, soft, res, cpu});
    if (neu) { q = neu.q ?? q; soft = neu.soft ?? soft; wechsel.push(+t.toFixed(1)); assert.ok(q >= floor - 1e-9 && q <= top + 1e-9, 'Stufe ' + q); }
  }
  zeit.sort((a, b) => a - b);
  return {ms: zeit[zeit.length >> 1], q, soft, wechsel, flaeche: flaeche / t / 1000 / top ** 2, unscharf: unscharf / t / 1000, spaet: spaet / t / 1000};
}
const drei = (g, o = {}) => [1, 2, 3].map(seed => lauf(g, {...o, seed})), alle = (l, f, was) => l.forEach((v, i) => assert.ok(f(v), `${was} (Folge ${i + 1}): ${JSON.stringify({...v, wechsel: v.wechsel.slice(0, 12)})}`));

// Schnelle Geraete bleiben unberuehrt.
for (const hz of [60, 90, 120]) alle(drei({hz, fest: 3, pix: 4, cpu: 30}), v => v.q === 1.05 && !v.wechsel.length, hz + ' Hz schnell');
// Im Stromsparmodus zeigt ein Telefon 30 Bilder, egal wie gross. Das scharfe Bild kommt zurueck.
alle(drei({hz: 30, fest: 5, pix: 8, cpu: 35}), v => v.q === 1.05 && !v.soft && v.unscharf < .03, 'fest 30 Hz');
// Bremst der Prozessor, hilft eine kleinere Aufloesung nicht.
alle(drei({fest: 40, pix: 5, cpu: 60}), v => v.q === 1.05 && !v.soft && v.unscharf < .03, 'Prozessor bremst');
// Knappe Grafik: fluessig, auch ohne einzelne spaete Bilder dazwischen, moeglichst scharf, und die Stufe steht fast immer still.
alle(drei({fest: 4, pix: 22, cpu: 45}), v => v.ms < 18 && v.spaet < .1 && v.q > .6 && v.wechsel.length <= 24, 'knappe Grafik');
// Langsame Grafik: innert fuenf Sekunden deutlich schneller.
alle(drei({fest: 6, pix: 70, cpu: 60}), v => v.ms < 35 && v.wechsel[0] < 5, 'langsame Grafik');
// Ohne Grafikkarte uebernimmt die CPU sofort und bleibt; die wenigen Gegenproben kosten kaum Zeit.
alle(drei({fest: 30, pix: 146, cpu: 14}), v => v.soft && v.ms < 18 && v.wechsel[0] < 1.5 && v.wechsel.length <= 10, 'ohne Grafikkarte');
// Lange Bilder am Anfang duerfen nicht fuer immer auf die CPU schalten.
alle(drei({fest: 4, pix: 5, cpu: 33, start: t => t < 1.8 ? 300 : 0}), v => !v.soft && v.q === 1.05 && v.wechsel.at(-1) < 120, 'Stocken am Anfang');
// Wird das Geraet warm und langsamer, folgt die Aufloesung.
alle(drei({fest: 3, pix: 10, cpu: 60, last: t => t < 120 ? 1 : 2.4}), v => v.ms < 18 && v.q < .9, 'warmes Geraet');
// Schwankt die Szene, pendelt die Stufe nicht mit.
alle(drei({fest: 4, pix: 14, cpu: 40, last: t => 1 + .45 * Math.sin(t / 7) + .25 * Math.sin(t / 2.3)}), v => v.wechsel.length <= 30 && v.spaet < .1 && v.ms < 18, 'wechselnde Szene');
// Fest gewaehlte Aufloesung und fest gewaehlter Grafikmodus bleiben, wie sie sind.
alle(drei({fest: 6, pix: 70, cpu: 20}, {res: false, cpu: false}), v => v.q === 1.05 && !v.soft && !v.wechsel.length, 'feste Wahl');
// Unsinnige Werte aendern nichts.
{ const p = pacer22(); for (const v of [NaN, -1, 0, Infinity, undefined]) assert.equal(p.add(v, {q: 1, top: 1, floor: .5, soft: false, res: true, cpu: true}), null); }
console.log('ok       Automatische Aufloesung an 12 nachgebildeten Geraeten, je drei Folgen zu zehn Minuten');
