"""Recalculate stance, mesh and flight statistics. No dependencies outside Python."""
import csv,json,hashlib,math,sys
from pathlib import Path
from zeiten28 import require
base=Path(__file__).resolve().parents[1]
R32='1aafcb10f06af89c9199a44aebc8e5f2fb7a4f18080fb9591aec666d574acf2e'
R33='c36c6898e00a594185cb1ace26e594f24e9063f19d25d40662f49fe1efd6028f'
R34='c18cb4438cda4d5fb267ebb23c5ecc8bf45b071496259daf01f3b5cf9c5e2f21'
series=[('felder','wenden',60,61),('felder','wenden',1821,1845),('steil','wenden',1891,1915),
        ('stufe','halten',2131,2155),('alle','springen',3901,3925),('steil','wenden',4800,4812),
        ('stufe','halten',4860,4872),('alle','springen',4910,4922)]
extra=[('steil','wenden',5441,5453),('stufe','halten',5490,5502),('alle','springen',5800,5812)]
blind=[('steil','wenden',6101,6109),('stufe','halten',6401,6409),('alle','springen',6701,6709)]
def plans(current):
    legacy=[('Basis','',series,[4,10]),('Zusatz','extra',extra,[4,7,10])]
    if not current:return legacy
    return legacy+[('Kontrolle','blind',blind,[4,10])]
def num(v):return type(v) in (int,float) and math.isfinite(v)
def load(file,digest,plan,levels):
    expected={(size,start):(wo,art,end) for size in levels for wo,art,start,end in plan}
    parsed={}
    for row in file.read_text().splitlines():
        require(len(row)<3000000,'Zeilenlänge')
        obj=json.loads(row);d=obj['data'];c=obj['config'];size=obj['size'];f=c['von'];key=(size,f)
        require(obj['hash']==digest and key in expected and key not in parsed,'Stand oder Gruppe')
        require(c['tier']=='katze' and expected[key]==(c['wo'],c['art'],c['bis']) and obj['factor']==1+.03*(size-4),'Versuch')
        ticks=150*(c['bis']-f)
        require(d['rig']['samples']==ticks*4 and d['takte']==ticks and d['rig']['over']==0 and d['rig']['segmentError']<1e-9,'Gelenke')
        contacts=d['sole32'];seen=set()
        require(len(contacts)==d['kontakt']['paare']>0,'Anzahl')
        for x in contacts:
            require(len(x)==16 and all(num(v) for i,v in enumerate(x) if i!=10),'Zahlen')
            require(all(type(x[k]) is int for k in (0,1,2,3,9,13)),'Punktindex')
            require(f<=x[0]<c['bis'] and 1<=x[1]<150 and 0<=x[2]<4 and tuple(x[:3]) not in seen,'Kontakt-ID')
            seen.add(tuple(x[:3]));n=(94,100,97,100)[x[2]]
            require(0<=x[3]<n and 0<=x[13]<n and 0<=x[9]<=n,'Punkte')
            require(0<=x[4]<=x[8]+.00001 and 0<=x[5]<=x[8]+.00001,'Weg')
            require(abs(x[12])<=math.pi/4+1e-9 and abs(x[11])<=math.pi,'Winkel')
            require((x[9]==0 and x[10] is None) or (x[9]>0 and num(x[10]) and 0<=x[10]<=x[8]+.00001),'Bodennähe')
        require(sum(x[4]>10 for x in contacts)==d['kontakt']['ueber10mm'],'Mittel')
        fl=d['flight33']
        require(0<=fl['under']<=fl['count']<=4*ticks and fl['count']%4==0 and num(fl['deepest']) and (fl['deepest']<-.1)==(fl['under']>0),'Flug')
        require(all(len(x)==7 and type(x[3]) is bool and all(num(y) for y in x[4:]) for x in fl['land']),'Landung')
        require(all(type(x[0]) is int and f<=x[0]<c['bis'] and type(x[1]) is int and 1<=x[1]<150 and type(x[2]) is int and 0<=x[2]<4 and x[6]>=0 for x in fl['land']),'Landepunkt')
        require(len({tuple(x[:3]) for x in fl['land']})==len(fl['land']) and len(fl['land'])%4==0,'Doppelte oder fehlende Landung')
        require(sum(x[4]<10 and x[5]<10 and x[6]>10 for x in fl['land'])==d['landung']['ueber10mm'],'Landefilter')
        parsed[key]=obj
    require(parsed.keys()==expected.keys(),'Unvollständig')
    return parsed
def tally(group):
    rows=[q for d in group for q in d['sole32']];fl=[d['flight33'] for d in group];peaks=[q for q in rows if q[8]>10]
    return [sum(d['takte'] for d in group),len(rows),sum(q[9]>0 for q in rows),sum((q[10] or 0)>10 for q in rows),
            round(max(q[10] or 0 for q in rows),3),sum(q[4]>10 for q in rows),len(peaks),
            sum(abs(q[12])>math.pi/4-1e-8 for q in peaks),round(max(q[8] for q in rows),3),
            sum(d['daneben'] for d in group),max(d['spaltMm'][-1] for d in group),
            sum(f['count'] for f in fl),sum(f['under'] for f in fl),round(min(f['deepest'] for f in fl),3),
            sum(d['landung']['ueber10mm'] for d in group),max(d['landung']['maxMm'] for d in group)]
def report(root,current=False):
    versions=['R33','R34'] if current else ['R32','R33']
    hashes=[R33,R34] if current else [R32,R33]
    for tag,suffix,plan,levels in plans(current):
        a,b=[load(root/(name+suffix+'.jsonl'),h,plan,levels) for name,h in zip(['old','new'],hashes)]
        for k in a:
            require(all(a[k][j]==b[k][j] for j in ('config','browser','version','size','factor')),'Umgebung')
            da,db=a[k]['data'],b[k]['data']
            require(da['bahn']==db['bahn'] and da['flight33']['count']==db['flight33']['count'],'Bewegung')
        for level in levels:
            groups=[[data[k]['data'] for k in sorted(data) if k[0]==level] for data in [a,b]]
            pairs=[{tuple(r[:3]) for d in g for r in d['sole32']} for g in groups]
            flags=[{tuple(r[:3]) for d in g for r in d['sole32'] if r[8]>10} for g in groups]
            shared=pairs[0]&pairs[1]
            for j,name in enumerate(versions):
                yield [tag,level,name,*tally(groups[j]),len(pairs[0]&pairs[1]),len(pairs[j]-pairs[1-j]),
                       len(flags[j]&shared),len(flags[0]&flags[1]),len((flags[j]-flags[1-j])&shared),
                       sum(x[3] and x[4]<10 and x[5]<10 and x[6]>10 for d in groups[j] for x in d['flight33']['land'])]
if __name__=='__main__':
    rows=list(report(Path(sys.argv[1]),'--r34' in sys.argv))
    t=csv.writer(sys.stdout,delimiter='\t',lineterminator='\n')
    t.writerow('Serie Stufe Version Schritte Paare Bodennah Nah_ueber10 Nah_Max_mm Mittel_ueber10 Alle_ueber10 Davon_an_45Grad Alle_Max_mm Abstand_ueber15 Abstand_Max_mm Flugpunkte Unter_minus0.1 Tiefster_mm Landung_ueber10 Landung_Max_mm Paare_gemeinsam Nur_diese_Fassung Gemeinsame_ueber10 Beide_ueber10 Nur_hier_ueber10 Landung_tragend_ueber10'.split())
    t.writerows(rows)
