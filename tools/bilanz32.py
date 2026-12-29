"""Compare matching simulation ticks, not just two totals. Python 3.10+."""
import csv,json,sys,math,hashlib
from pathlib import Path
from zeiten28 import require
OLD='6d6692eac20c115d972b9a43e5987e5461c0009a1fa4d30282d212198aae7590'
NEW="1aafcb10f06af89c9199a44aebc8e5f2fb7a4f18080fb9591aec666d574acf2e"  # archivierte R32
plans=[[(60,61),(1821,1845),(1891,1915),(2131,2155),(3901,3925)],[(4800,4812),(4860,4872),(4910,4922)]]
def load(f,digest,plan):
    bunch=[json.loads(s) for s in f.read_text().splitlines()]
    require(len(bunch)==len(plan),'unvollständige Serie')
    for row,(first,last) in zip(bunch,plan):
        c,d=row['config'],row['data']
        require(row['hash']==digest and c['tier']=='katze' and (c['von'],c['bis'])==(first,last),'Fassung oder Fall')
        require(d['rig']['samples']==(last-first)*600 and d['rig']['over']==0 and d['daneben']==0,'Gelenke oder Abstand')
        a=d['sole32']
        require(len(a)==d['kontakt']['paare']>0 and sum(x[4]>10 for x in a)==d['kontakt']['ueber10mm'],'Kontaktzahl')
        seen=set()
        for x in a:
            require(len(x)==11 and all(type(x[i]) is int for i in (0,1,2,3,9)),'Zeile')
            k=tuple(x[:3])
            require(first<=x[0]<last and 1<=x[1]<150 and 0<=x[2]<4 and k not in seen,'Doppelt oder ausserhalb')
            seen.add(k)
            n=[94,100,97,100][x[2]]
            require(0<=x[3]<n and 0<=x[9]<=n and ((x[10] is None)==(x[9]==0)),'Punkte')
            require(all(type(v) in (int,float) and math.isfinite(v) for v in x[:10]) and
                    (x[10] is None or type(x[10]) in (int,float) and 0<=x[10]<=x[8]+1e-6) and
                    0<=x[4]<=x[8]+1e-6 and 0<=x[5]<=x[8]+1e-6,'Abstand')
    return bunch
def summary(data):
    a=[p for r in data for p in r['data']['sole32']]
    cover=[p for p in a if p[9]>0]
    def stat(rows,i):
        v=sorted(p[i] for p in rows)
        return [sum(x>10 for x in v),round(v[math.ceil(.95*len(v))-1],4),round(v[-1],4)]
    return [len(a),len(cover),*stat(a,4),*stat(a,5),*stat(cover,10),*stat(a,8)]
def report(root):
    for j,(name,ref,run) in enumerate([('Basis','ref','neu'),('Zusatz','rex','weiter')]):
        one,two=[load(root/(f+'.jsonl'),h,plans[j]) for f,h in [(ref,OLD),(run,NEW)]]
        for a,b in zip(one,two):
            require(all(a[k]==b[k] for k in ('config','version','browser')),'Umgebung')
            d,e=a['data'],b['data']
            require(d['bahn']==e['bahn'] and d['rig']['supports']==e['rig']['supports'],'Bahn oder Standzeiten')
            require([x[:3] for x in d['sole32']]==[x[:3] for x in e['sole32']],'Kontaktpaare')
        for version,group in [('R31',one),('R32',two)]:
            yield [name,version,*summary(group)]
if __name__=='__main__':
    rows=list(report(Path(sys.argv[1])))
    out=csv.writer(sys.stdout,delimiter='\t',lineterminator='\n')
    out.writerow(['Serie','Stand','Paare','Bodennah']+[f'{k}_{s}' for k in ['Mittel','Tiefster','Bodennah','Alle'] for s in ['ueber10mm','P95_mm','Max_mm']])
    out.writerows(rows)
