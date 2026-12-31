"""Unabhängige lokale Prüfung einer vollständigen oder unterbrochenen Prüfdatei aus R28 bis R40."""
import argparse
from bisect import bisect_left
from decimal import Decimal, ROUND_HALF_UP
from itertools import groupby
import json
from math import fsum, isfinite
from pathlib import Path

LIMIT=200_000

def require(ok,field):
    if not ok:
        raise ValueError('Unstimmig oder unvollständig · '+field)

def unique(seq):
    d={}
    for k,v in seq:
        require(k not in d,'doppeltes Feld')
        d[k]=v
    return d

def reject(_):
    raise ValueError('Nicht endliche Zahl')

def read(path):
    with path.open('rb') as f:
        buf=f.read(8_388_609)
    require(len(buf)<=8_388_608,'Dateigrösse')
    return json.loads(buf.decode('utf-8-sig'),object_pairs_hook=unique,parse_constant=reject)

def number(x):
    return type(x) in (int,float) and 0<=x<=2**53-1 and isfinite(x)

def count(d,key,expected):
    v=d[key]
    require(type(v) is int and v==expected,key)

def quantile(ordered,p):
    return ordered[(len(ordered)*p+99)//100-1]

def match(d,key,v,tol=0):
    actual=d[key]
    require(number(actual) and abs(actual-v)<=tol,key)

def rounded(x):
    # JS toFixed(3) starts from the exact binary floating point value.
    return float(Decimal.from_float(float(x)).quantize(Decimal('.001'),rounding=ROUND_HALF_UP))

def block(d,rows):
    count(d,'frames',len(rows))
    count(d,'over250',sum(v>250 for v in rows))
    match(d,'ms',fsum(rows),.000501)
    require(type(d['cpu']) is int and 0<=d['cpu']<=len(rows),'CPU-Menge')
    mean=d['meanCPU']
    if d['cpu']:
        require(type(mean) is list and len(mean)==6 and all(number(v) for v in mean),'CPU-Mittel')
    else:
        require(mean is None,'CPU ohne Bild')
    a=sorted(rows)
    for k,p in [('medianMs',50),('p95Ms',95),('maxMs',100)]:
        if a:
            match(d,k,rounded(quantile(a,p)))
        else:
            require(d[k] is None,k)

def verify(d):
    v29=d['version'] in ('Aareplay-R29','Aareplay-R30','Aareplay-R31','Aareplay-R32','Aareplay-R33','Aareplay-R34','Aareplay-R35','Aareplay-R36','Aareplay-R37','Aareplay-R38','Aareplay-R39','Aareplay-R40')
    require(v29 or d['version']=='Aareplay-R28','Version')
    require(('quality29' in d['trial'])==v29,'Daten passen nicht zur Version')
    require('fullIntervalsMs' in d,'Prüfdatei mit allen Intervallen erforderlich')
    raw=d['fullIntervalsMs']
    require(type(raw) is list and 0<len(raw)<=LIMIT,'Intervalle')
    require(all(number(x) and x>0 for x in raw),'positive Bildabstände')
    count(d,'frames',len(raw))
    tail=raw[-3600:]
    count(d,'windowSize',len(tail))
    a=d['intervalsMs']
    require(type(a) is list and all(number(x) for x in a) and a==tail,'Reihenfolge im Zeitfenster')
    match(d,'activeSeconds',fsum(raw)/1000,.005001)
    rank=sorted(tail)
    for k,p in [('medianMs',50),('p95Ms',95),('p99Ms',99)]:
        match(d,k,quantile(rank,p))
    for k in (20,50,100):
        count(d,'over%dWindow'%k,sum(x>k for x in tail))
    t=d['trial'];target=t['target']
    require(type(target) is int and target in (60,600),'Dauer')
    require(type(t['complete']) is bool,'Abschluss')
    parts=[[] for _ in range(target//60)]
    seconds=0.
    for x in raw:
        require(seconds<target-1e-8,'zusätzliche Werte nach Ziel')
        parts[min(len(parts)-1,int((seconds+1e-8)//60))].append(x)
        seconds+=x/1000
    require(t['complete']==(seconds>=target-1e-8),'Abschluss zu Dauer')
    require(type(t['blocks']) is list and len(t['blocks'])==len(parts),'Minutenzahl')
    for k in ('switched','variable'):
        require(type(t[k]) is bool,k)
    require(t['animal'] in ('cat','fox'),'Figur')
    require(number(t['metres']) and type(t['turnDegrees']) is int and t['turnDegrees']>=0,'Weg')
    require(type(d['autoChanges']) is int and d['autoChanges']>=0 and
            type(d['changes']) is int and d['changes']>=0,'Änderungen')
    require(d['mode'] in ('auto','fixed'),'Auflösung')
    require(t['variable'] or not (d['autoChanges'] or d['changes'] or d['mode']=='auto' or d['requested']=='auto'),'variable Bedingungen')
    for data,part in zip(t['blocks'],parts):
        block(data,part)
    block(t['all'],raw)
    count(t['all'],'cpu',sum(b['cpu'] for b in t['blocks']))
    s=d['session28'];bounds=[1000/60,20,1000/30,50,100,250]
    require(s['schema']=='aareplay.intervals.v1' and s['upperMs']==bounds+[None],'Klassen')
    bins=[0]*7
    for x in raw:
        bins[bisect_left(bounds,x)]+=1
    require(s['bins']==bins and all(type(x) is int for x in s['bins']),'Verteilung')
    for k in (20,50,100,250):
        count(s,'over%d'%k,sum(x>k for x in raw))
    count(d,'over250ms',bins[-1])
    match(s,'peakMs',max(raw))
    streak=max((sum(1 for _ in g) for late,g in groupby(raw,lambda x:x>50) if late),default=0)
    count(s,'maxStreak50',streak)
    if v29:
        q=t['quality29']
        expected='target' if t['complete'] else ('limit' if len(raw)==LIMIT else 'interrupted')
        require(q['stop']==expected,'Endgrund')
        count(q,'over34',sum(v>34 for v in raw))
        count(q,'over50',sum(v>50 for v in raw))
        count(q,'sparseMinutes',sum(len(part)<600 for part in parts))
        match(q,'lateMs',fsum(v for v in raw if v>50),.000501)
    return dict(vollstaendig=t['complete'],intervalle=len(raw),ueber50=s['over50'],serie=streak,
                p95_ms=t['all']['p95Ms'],spitze_ms=s['peakMs'])

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('dateien',type=Path,nargs='+')
    parser.add_argument('--nur-vollstaendig',action='store_true')
    args=parser.parse_args()
    bad=False
    for path in args.dateien:
        try:
            record=verify(read(path))
            print(json.dumps(record,ensure_ascii=False))
            if args.nur_vollstaendig and not record['vollstaendig']:
                bad=True
        except (OSError,ValueError,KeyError,IndexError,TypeError,OverflowError,RecursionError) as e:
            print('Abgelehnt ·',type(e).__name__,str(e)[:120] if type(e) is ValueError else '')
            bad=True
    raise SystemExit(1 if bad else 0)
