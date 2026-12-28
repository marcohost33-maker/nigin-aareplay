// Aggregate only. No passthrough of input strings, tags, location or hardware properties.
export function brief15Text(trial){
 const {all:a,complete}=trial;
 if(typeof complete!=='boolean'||!a||!Number.isSafeInteger(a.frames)||a.frames<=0||
    !Number.isSafeInteger(a.over250)||a.over250<0||a.over250>a.frames||
    ![a.ms,a.medianMs,a.p95Ms,a.maxMs].every(v=>Number.isFinite(v)&&v>=0)||
    a.medianMs>a.p95Ms||a.p95Ms>a.maxMs||a.ms<a.maxMs)throw RangeError('Messwerte');
 const n=v=>v.toFixed(1).replace('.',',');
 return ['Aareplay · Bildzeiten',complete?'Abgeschlossen':'Unterbrochen',
 'Dauer in s  '+n(a.ms/1000),'Intervalle  '+a.frames,
 'Median in ms  '+n(a.medianMs),'P95 in ms  '+n(a.p95Ms),
 'Maximum in ms  '+n(a.maxMs),'Über 250 ms  '+a.over250,
 'Anteil über 250 ms in Prozent  '+n(100*a.over250/a.frames)].join('\n')+'\n'
}
