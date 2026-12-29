// Verify an optional earlier measurement taken before the narrow-screen line wrap.
// Only this one explicit CSS rule and its CSP digest may differ.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {FILE} from './messen.mjs';
const sha=(s,fmt='hex')=>createHash('sha256').update(s).digest(fmt);
export function messstand27(){
 const html=readFileSync(fileURLToPath(FILE),'utf8');
 const sha256=sha(html);
 if(!process.argv.includes('--vor-umbruch'))return {sha256,quelle:sha256};
 const line='.bilanz27 strong{white-space:normal;text-wrap:balance}\n';
 assert.equal(html.split(line).length,2);
 const css=html.split('<style>')[1].split('</style>')[0];
 assert.ok(css.includes(line));
 const before=html.replace(line,'').replace("style-src 'sha256-"+sha(css,'base64')+"'", "style-src 'sha256-"+sha(css.replace(line,''),'base64')+"'");
 assert.equal(sha(before),'6ee51616f930d077bad0e13684bc06f09c3d600a54087009173a493927dcfa84');
 assert.equal(html.slice(html.indexOf('<body>')),before.slice(before.indexOf('<body>')));
 console.error('Nur Zeilenumbruch und CSS-Hash abweichend.',sha(before),'→',sha256);
 return {sha256,quelle:sha(before)}
}
