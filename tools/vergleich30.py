"""Prüft die lokale Geräteprüfung und gibt vergleichbare Werte als TSV aus."""
import argparse
import re
from math import isclose
from pathlib import Path
from zeiten28 import read, require, number

PROFILE={'animal':'Tier','scope':'Prüfumfang','body':'Tiergrösse','light':'Licht','wind':'Wind','motion':'Bewegung',
         'quality':'Auflösung','width':'Fensterbreite','height':'Fensterhöhe','scale':'Testdauer'}
VIEWS=('Kiesweg','Atelierhaus','Weitblick')


def keys(d,fields):
    require(type(d) is dict and set(d)==set(fields),'Felder '+str(fields))


def series(run,v2):
    keys(run,['profile','rows'])
    p,rows=run['profile'],run['rows']
    keys(p,PROFILE if v2 else set(PROFILE)-{'scope','body'})
    if v2:
        require(p['scope'] in ('all','cpu','light','full') and number(p['body']) and p['body']>0,'Prüfumfang')
        require(p['light'] in (0,1,2),'Licht')
    require(p['animal'] in ('cat','fox') and type(p['motion']) is bool,'Tier oder Bewegung')
    require(type(p['light']) is int and p['light']>=0 and number(p['wind']),'Licht oder Wind')
    require(p['motion'] or p['wind']==0,'Wind trotz Pause')
    for k in ('width','height'):
        require(type(p[k]) is int and 0<p[k]<100000,k)
    for k in ('scale','quality'):
        require(number(p[k]) and p[k]>0,k)
    require(type(rows) is list and len(rows) in (3,9),'Ansichten')
    modes=('cpu',) if len(rows)==3 else ('light','full','cpu')
    if v2:
        modes=('light','full','cpu') if p['scope']=='all' else (p['scope'],)
        require(len(rows)==3*len(modes),'Umfang und Zeilenzahl')
    for i,r in enumerate(rows):
        keys(r,['mode','view','size','work','median','p95'])
        require(r['mode']==modes[i//3] and r['view']==VIEWS[i%3],'Reihenfolge')
        require(isinstance(r['size'],str) and re.fullmatch('[1-9][0-9]* × [1-9][0-9]*',r['size']),'Bildgrösse')
        w=r['work']
        require(type(w) is list and len(w)>=3 and all(number(x) and x>0 for x in w),'Rohzeiten')
        a=sorted(w)
        for k,v in [('median',a[(len(a)-1)//2]),('p95',a[len(a)-1-len(a)//20])]:
            require(number(r[k]) and r[k]==v,k)
    return rows


def verify(d):
    keys(d,['schema','version','first','second','comparison'])
    v2=d['schema']=='aareplay.device.v2' and d['version'] in ('R31','R32','R33','R34','R35','R36','R37','R38','R39','R40')
    require(v2 or d['schema']=='aareplay.device.v1' and d['version']=='R30','Format')
    a,b,c=d['first'],d['second'],d['comparison']
    x=series(a,v2)
    if b is None:
        require(c is None,'Einzellauf')
        return 'Einzellauf',[]
    y=series(b,v2)
    keys(c,['reason','rows'])
    reason=next((v for k,v in PROFILE.items() if a['profile'].get(k)!=b['profile'].get(k)),'')
    if not reason and len(x)!=len(y):
        reason='Grafikmodi'
    if not reason and any(l['size']!=r['size'] for l,r in zip(x,y)):
        reason='Grafikmodus oder Bildgrösse'
    require(c['reason']==reason and type(c['rows']) is list,'Vergleichsgrund')
    require(len(c['rows'])==(0 if reason else len(x)),'Zeilenzahl')
    for l,r,t in zip(x,y,c['rows']):
        keys(t,['mode','view','before','after','deltaPct','short'])
        require(t['mode']==l['mode'] and t['view']==l['view'],'Zuordnung')
        for k,v in [('before',l['median']),('after',r['median'])]:
            require(number(t[k]) and t[k]==v,k)
        require(t['short'] is (min(len(l['work']),len(r['work']))<20),'Kurzprobe')
        pct=t['deltaPct']
        require(type(pct) in (int,float) and isclose(pct,100*(r['median']/l['median']-1),
                                                    rel_tol=1e-12,abs_tol=1e-10),'Differenz')
    return reason,c['rows']


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('datei',type=Path)
    try:
        reason,rows=verify(read(cli.parse_args().datei))
    except (OSError,KeyError,ValueError,RecursionError,OverflowError,TypeError) as exc:
        cli.error(str(exc))
    if reason:
        print('Keine Differenz · '+reason)
    else:
        print('Modus\tAnsicht\tVorher_ms\tNachher_ms\tÄnderung_Prozent\tKurzprobe')
        for r in rows:
            print(r['mode'],r['view'],r['before'],r['after'],round(r['deltaPct'],3),int(r['short']),sep='\t')
