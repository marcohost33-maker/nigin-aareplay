// Accept a complete, single-test Node TAP result only. Never pool evidence across tests.
export function wertung(tap,zeuge,status,signal){
 const none='KEIN BEFUND';
 if(signal||![0,1].includes(status))return none;
 const lines=tap.replaceAll('\r','').trimEnd().split('\n');
 const records=lines.filter(l=>/^(?:not )?ok \d+ - /.test(l));
 if(lines[0]!=='TAP version 13'||records.length!==1||!new RegExp('^(?:not )?ok 1 - '+zeuge).test(records[0])||/# (SKIP|TODO)/i.test(records[0]))return none;
 const i=lines.indexOf(records[0]),start=lines.indexOf('1..1');
 if(start<=i||lines.filter(l=>/^\d+\.\./.test(l)).length!==1)return none;
 for(const [key,value] of Object.entries({tests:1,pass:1-status,fail:status,cancelled:0,skipped:0,todo:0})){
  const matches=lines.filter(s=>s.startsWith('# '+key+' '));
  if(matches.length!==1||matches[0]!=='# '+key+' '+value||lines.indexOf(matches[0])<start)return none
 }
 if(!/^# duration_ms [0-9]+(?:\.[0-9]+)?$/.test(lines.at(-1)))return none;
 if(status===0)return records[0].startsWith('ok ')?'UEBERSEHEN':none;
 if(!records[0].startsWith('not ok '))return none;
 const end=lines.indexOf('  ...',i+1);
 if(end<0||end>=start)return none;
 const details=lines.slice(i+1,end).filter(l=>/^  (?:code|failureType):/.test(l));
 return details.length===2&&details.includes("  code: 'ERR_ASSERTION'")&&details.includes("  failureType: 'testCodeFailure'")?'gefunden ':none
}
