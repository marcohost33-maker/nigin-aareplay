"""Separate eligibility (pursuit began within 60 s) from its outcome."""
from pathlib import Path
from collections import Counter
from math import isfinite
from copy import deepcopy
import argparse, json, sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from zeiten28 import unique, reject

HASHES={'27a':'6ee51616f930d077bad0e13684bc06f09c3d600a54087009173a493927dcfa84',
        '27':'7caffb3745824dc18a5d274773f53ea23af616d22eb39b7970af2b246481aca5',
        '28':'cc428d7bf61097016a4a0154c5a76a904a2d1bd052ca2e29bad1f71f3ee4083f'}
HASHES['29']='4ba3aa3e3e2e6e26209ff3d222a4a0ef0381e905cc14c4fd0226d90fc7e7a783'
def need(x,reason):
    if not x:raise ValueError(reason)
def index(r):return r['folge'],r['katze'],r['id'],r['extra']
def meta(r,ver):
    need(r['sha256']==HASHES[ver] and r['browser']=='chromium' and r['version']=='143.0.7499.0','Stand')
def valid(r,end):
    f,cat,i,e=index(r)
    need(type(cat) is bool and type(f) is int and f in (1,37),'Gruppe')
    need(type(i) is int and 0<=i<(96 if f==1 else 24) and type(e) in (int,float) and e in (0,.5,1),'Index')
    need(type(r['hund']) is int and r['hund']==i%6 and type(r['seed']) is int and r['seed']==f*7919+13+i,'Hund/Seed')
    for k in ('x','z','X','Z'):need(type(r[k]) in (float,int) and isfinite(r[k]),'Ort')
    a,t,j=r['art'],r['t'],r['jagd']
    need(a in ('fang','heim','distanz','offen','ungesehen') and type(t) is int and 1<=t<=end,'Ende')
    need((j is None)==(a=='ungesehen'),'Jagd')
    if j is not None:need(type(j) is int and 1<=j<=t,'Beginn')
    need(t==end or a not in ('offen','ungesehen'),'unvollständige Reihe')
def groups(rows,ver,rev):
    triples=ver!='27a'
    out={}
    need(len(rows)==4,'Gruppenzahl')
    for g in rows:
        meta(g,ver)
        need(g['reverse'] is rev and type(g['katze']) is bool and type(g['folge']) is int,'Richtung')
        need(len(g['rows'])==(3 if triples else 2),'Vorsprünge')
        for k,series in enumerate(g['rows']):
            need(len(series)==(96 if g['folge']==1 else 24),'Umfang')
            for i,r in enumerate(series):
                valid(r,3600 if triples else 1320)
                key=index(r)
                need(key==(g['folge'],g['katze'],i,k/2) and key not in out,'Zeile doppelt oder falsch')
                if k:
                    a=out[key[:3]+(0,)]
                    need(all(a[p]==r[p] for p in ['x','z','X','Z','jagd']),'Paar')
                out[key]=r
    need(len(out)==(720 if triples else 480),'Zahl')
    return out
def extend(base,more,ver,limit):
    out=base.copy()
    todo={k for k,r in base.items() if r['art']=='offen'}
    for r in more:
        meta(r,ver);valid(r,limit);k=index(r)
        need(k in todo,'falsche oder doppelte Verlängerung')
        todo.remove(k)
        need(r['t']>base[k]['t'] and r['art'] not in ('offen','ungesehen'),'keine Entscheidung')
        item={a:r[a] for a in base[k]}
        need(all(item[x]==y for x,y in base[k].items() if x not in ('t','art')),'abweichende Startlage')
        out[k]=item
    need(not todo,'fehlender Nachlauf')
    return out
def check(d):
    old=groups(d['alt/paare'],'27a',True)
    before=extend(old,d['alt/nachlauf'],'27',3600)
    ref=groups(d['R28'],'28',False)
    now=groups(d['R29hin'],'29',False)
    rev=groups(d['R29'],'29',True)
    need(ref==now and now==rev,'anderes Ergebnis bei Version oder Umkehrung')
    for k,r in before.items():
        y=now[k]
        if r['art']=='ungesehen':
            need(y['jagd'] is None or y['jagd']>1320,'vorher ungesehen')
            need(all(r[p]==y[p] for p in ['x','z','X','Z']),'Startort')
        else:need(y==r,'frühere Jagd falsch übernommen')
    final=extend(now,d['weiter'],'29',7200)
    stats=[]
    for cat in [True,False]:
        for f in [1,37,None]:
            rows=[r for r in final.values() if r['katze']==cat and (f is None or f==r['folge'])]
            for e in [0,.5,1]:
                run=[r for r in rows if r['extra']==e]
                pair=Counter()
                for r in run:
                    if r['jagd'] is None:continue
                    a=final[index(r)[:3]+(0,)]
                    pair['FF' if a['art']=='fang' and r['art']=='fang' else 'FE' if a['art']=='fang' else 'EF' if r['art']=='fang' else 'EE']+=1
                stats.append(dict(tier='Digi Cat' if cat else 'Nigin',folge=f or 'beide',extra=e,
                    start=len(run),spaet=sum((v['jagd'] or 0)>1320 for v in run),arten=dict(Counter(v['art'] for v in run)),paar=dict(pair)))
    return stats
def load(path):
    return {k:[json.loads(s,object_pairs_hook=unique,parse_constant=reject) for s in (path/(k+'.jsonl')).read_text().splitlines()] for k in ['alt/paare','alt/nachlauf','R28','R29hin','R29','weiter']}
if __name__=='__main__':
    data=load(Path(sys.argv[1]));stats=check(data)
    failures=0
    def challenge(f):
        global failures
        temp=deepcopy(data);f(temp)
        try:check(temp)
        except (ValueError,KeyError,TypeError):failures+=1
        else:raise AssertionError('Fehler übersehen')
    for key in data:
        challenge(lambda t:t[key].pop())
        challenge(lambda t:t[key].append(t[key][0]))
        challenge(lambda t:t[key][0].update(sha256='falsch'))
    for key in ['alt/nachlauf','weiter']:
        for field,value in [('katze',0),('x',0),('art','offen'),('t',1319),('jagd',None),('extra',False),('seed',False),('hund',False)]:
            challenge(lambda t:t[key][0].update({field:value}))
    for key in ['R28','R29','R29hin','alt/paare']:
        for field,value in [('x',0),('jagd',False),('t',True),('extra',False)]:
            challenge(lambda t:t[key][0]['rows'][0][0].update({field:value}))
    print(json.dumps(dict(messungen=stats,abgelehnt=failures),ensure_ascii=False,indent=2))
