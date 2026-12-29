import {wertung} from '../wertung28.mjs';
import assert from 'node:assert/strict';
const sample=`TAP version 13
# Subtest: Hunde: sie jagen
not ok 1 - Hunde: sie jagen
  ---
  failureType: 'testCodeFailure'
  code: 'ERR_ASSERTION'
  ...
1..1
# tests 1
# suites 0
# pass 0
# fail 1
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1.24`;
const result=(t,n=1,signal=null)=>wertung(t,'Hunde: sie',n,signal);
assert.equal(result(sample),'gefunden ');
const passed='TAP version 13\nok 1 - Hunde: sie jagen\n'+sample.slice(sample.indexOf('1..1')).replace('fail 1','fail 0').replace('pass 0','pass 1');
assert.equal(result(passed,0),'UEBERSEHEN');
const bad=[
 [sample.replace('# tests 1','# tests 2')],[sample.replace('# pass 0','# pass 1')],
 [sample.replace('1..1','1..2')],[sample.replace('# duration_ms 1.24','')],
 [sample.replace('  ...',"  code: 'ERR_OTHER'\n  ...")],
 [sample.replace('# fail 1','# fail 0\n# fail 1')],[sample.replace('  ...','  ...\nok 2 - fremd')],
 [passed.split('1..1')[0],0],[passed.replace('skipped 0','skipped 1'),0],
 [sample,0],[sample,1,'SIGKILL'],[sample.replace('ERR_ASSERTION','ERR_TIMEOUT')],
 [sample.replace('testCodeFailure','hookFailed')],[sample.replace('cancelled 0','cancelled 1')],
 [sample.replace('  ...','')],[sample.replace('not ok 1 - Hunde','not ok 1 - Katze')],
 [sample+'\nnot ok 2 - Andere'],['ok 1 - Hunde: sie jagen # SKIP',0],
 [sample.replace('ERR_ASSERTION','ERR_TIMEOUT')+"\n  code: 'ERR_ASSERTION'"],['',0],
 [sample.replace("  code: 'ERR_ASSERTION'","      code: 'ERR_ASSERTION'")]
];
for(const args of bad)assert.equal(result(...args),'KEIN BEFUND');
console.log(bad.length+' uneindeutige Testausgaben verworfen');
