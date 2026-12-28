// Prueft Content-Security-Policy, SHA256SUMS.txt und dass README.md und index.html Stand, Datei und Pruefsumme richtig nennen.
// Ohne Abhaengigkeiten.
//   node tools/pruefen.mjs             meldet Abweichungen (Exit 1)
//   node tools/pruefen.mjs schreiben   rechnet die CSP von index.html, SHA256SUMS.txt und die Angaben in README.md und index.html neu
// Die CSP der Spieldatei setzt quelle/build.py; hier wird sie nur geprueft.
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SPIEL = /^NIGIN_Aareplay_(R\d+)\.html$/, dateien = readdirSync(ROOT).filter(f => SPIEL.test(f));
if (dateien.length !== 1) throw Error(`${dateien.length} statt 1 Spieldatei: ${dateien.join(', ')}`);
export const GAME = dateien[0], STAND = GAME.match(SPIEL)[1];
const META = /<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>/g;
const b64 = text => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;

export function policy(html) {
  const metas = html.match(META) ?? [];
  if (metas.length !== 1) throw Error(`${metas.length} statt 1 Content-Security-Policy`);
  const out = {};
  for (const part of metas[0].match(/content="([^"]*)"/)[1].split(';')) {
    const [name, ...values] = part.trim().split(/\s+/);
    if (name) out[name] = values;
  }
  return out;
}
export function inline(html, tag) {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map(m => b64(m[1]));
}
export function cspFehler(html) {
  const p = policy(html), bad = [], same = (a, b) => [...a].sort().join() === [...b].sort().join();
  if (p['default-src']?.join() !== "'none'") bad.push("default-src ist nicht 'none'");
  if (p['connect-src'] && p['connect-src'].join() !== "'none'") bad.push("connect-src ist nicht 'none'");
  for (const [name, tag] of [['script-src', 'script'], ['style-src', 'style']]) {
    if (!same(p[name] ?? [], inline(html, tag))) bad.push(`${name} passt nicht zum Inhalt`);
  }
  if (/<script\b[^>]*\ssrc=|<link\b[^>]*\shref=/i.test(html)) bad.push('nachgeladene Datei');
  if (/\son[a-z]+\s*=\s*"[^"]*"/i.test(html.replace(/<script\b[\s\S]*?<\/script>/g, ''))) bad.push('Ereignis-Attribut im HTML');
  return bad;
}
export const summe = () => `${createHash('sha256').update(readFileSync(join(ROOT, GAME))).digest('hex')}  ${GAME}\n`;

// R23 ging mit der Pruefsumme von R22 in der README hinaus. Seither wird jede dieser Angaben mitgeprueft.
export function angaben(text) {
  return text.replace(/NIGIN_Aareplay_R\d+\.html/g, GAME).replace(/Version R\d+/g, `Version ${STAND}`).replace(/[0-9a-f]{64}  NIGIN_Aareplay_R\d+\.html\n/g, summe());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sums = join(ROOT, 'SHA256SUMS.txt'), index = join(ROOT, 'index.html');
  if (process.argv[2] === 'schreiben') {
    const html = readFileSync(index, 'utf8');
    writeFileSync(index, html.replace(/style-src '[^;]*'/, `style-src ${inline(html, 'style').join(' ')}`));
    writeFileSync(sums, summe());
    for (const f of ['README.md', 'index.html']) writeFileSync(join(ROOT, f), angaben(readFileSync(join(ROOT, f), 'utf8')));
  }
  let bad = 0;
  for (const f of [GAME, 'index.html']) {
    const fehler = cspFehler(readFileSync(join(ROOT, f), 'utf8'));
    bad += fehler.length;
    console.log(fehler.length ? `FEHLER   ${f}: ${fehler.join('; ')}` : `ok       CSP ${f}`);
  }
  if (readFileSync(sums, 'utf8') === summe()) console.log('ok       SHA256SUMS.txt');
  else { console.log('FEHLER   SHA256SUMS.txt'); bad++; }
  for (const f of ['README.md', 'index.html']) {
    const text = readFileSync(join(ROOT, f), 'utf8'), ok = text === angaben(text) && text.includes(GAME) && text.includes(`Version ${STAND}`) && (f !== 'README.md' || text.includes(summe()));
    console.log(ok ? `ok       Angaben ${f}` : `FEHLER   Angaben ${f}: Stand, Dateiname oder Pruefsumme`); if (!ok) bad++;
  }
  process.exitCode = bad ? 1 : 0;
}
