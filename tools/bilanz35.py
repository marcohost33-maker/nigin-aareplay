"""R35. Pair identical commands, record contact changes and non-stance cases too."""
import sys,math,hashlib,csv
from pathlib import Path
from collections import Counter
from bilanz33 import load,plans,tally,require,base,R34,num
R35=hashlib.sha256((base/'NIGIN_Aareplay_R35.html').read_bytes()).hexdigest()
challenge=[('steil','wenden',7341,7353),('stufe','halten',7881,7893),('alle','springen',8311,8323)]
def rows(root):
    for name,suffix,plan,levels in plans(True)+[('Neu','test',challenge,[4,7,10])]:
        a,b=[load(root/(key+suffix+'.jsonl'),h,plan,levels) for key,h in [('old',R34),('new',R35)]]
        for k in a:
            require(all(a[k][j]==b[k][j] for j in ('config','browser','version','size','factor')),'Umgebung')
            da,db=a[k]['data'],b[k]['data']
            require(da['bahn']==db['bahn'] and da['flight33']['count']==db['flight33']['count'],'Bahn')
            for d in (da,db):
                m=d['movement35'];status=m['status'];n=d['takte'];yaw=m['yaw']
                require(len(status)==len(yaw)==n and set(status)<=set('0123456789abcdefAT'),'Status')
                require(all(type(v) is int and abs(v)<=314160 for v in yaw),'Rumpf')
                stand=[int(c,16).bit_count() for c in status if c not in 'AT']
                require([stand.count(i) for i in range(5)]==d['tragendePfoten'] and sum(stand)==m['stanceSteps'] and stand.count(0)==m['noSupport'],'Stand')
                require(all(type(m[x]) is int and 0<=m[x]<=4*n for x in ('nearPairs','nearOver','freeOver','limited','stops','maxRun')),'Zähler')
                require(m['nearOver']<=m['nearPairs'] and m['freeOver']+sum((r[10] or 0)>10 for r in d['sole32'])==m['nearOver'],'Bodennah')
                require(all(num(m[x]) and m[x]>=0 for x in ('slip','maxNear','maxFree')) and m['maxFree']<=m['maxNear']<=m['slip'],'Weg')
                require(m['stops']<=m['limited']<=n and m['maxRun']<=m['limited'],'Drehung')
                events={(r[0],r[1],r[2]) for r in d['sole32']}
                for j,c in enumerate(status):
                    if not j%150 or c in 'AT' or status[j-1] in 'AT':continue
                    mask=int(c,16)&int(status[j-1],16)
                    for i in range(4):
                        if mask & 1<<i:events.remove((k[1]+j//150,j%150,i))
                require(not events,'Kontaktmaske')
        for level in levels:
            yield name,level,[[g[k] for k in sorted(g) if k[0]==level] for g in (a,b)]
def contacts(group):
    return {tuple(r[:3]):r for o in group for r in o['data']['sole32']}
def deltas(gr):
    return [abs(math.degrees(math.remainder((a-b)/1e5,2*math.pi))) for l,r in zip(*gr) for a,b in zip(l['data']['movement35']['yaw'],r['data']['movement35']['yaw'])]
def metrics(groups):
    for name,level,gr in groups:
        pair=[contacts(g) for g in gr];shared=pair[0].keys()&pair[1].keys()
        for j,version in enumerate(['R34','R35']):
            data=[o['data'] for o in gr[j]];m=[d['movement35'] for d in data]
            yield [name,level,version,*tally(data),len(shared),len(pair[j])-len(shared),
                   sum(pair[j][k][8]>10 for k in shared),sum(pair[j][k][8]>10 and pair[1-j][k][8]<=10 for k in shared),
                   *[sum(d[k] for d in m) for k in ('stanceSteps','noSupport','limited','stops','nearPairs','nearOver','freeOver')],
                   max(d['maxRun'] for d in m),max(d['laengsteLuftphase'] for d in data),
                   round(max(d['maxNear'] for d in m),4),round(sum(d['slip'] for d in m),3)]
def series_map(groups):
    idx={}
    for name,l,gr in groups:
        for a,b in zip(*gr):
            for f in range(a['config']['von'],a['config']['bis']):
                idx[l,f]=[a,b]
    return idx
def cases(groups,root):
    idx=series_map(groups)
    for fname,origin in [('Vorversion','R33'),('Faelle','R34')]:
        with (root/('Referenz_'+fname+'.tsv')).open() as f:
            for r in csv.DictReader(f,delimiter='\t'):
                if r['Status']!='neu':continue
                l,seed,t,i=[int(r[k]) for k in ['Stufe','Folge','Takt','Pfote']]
                pair=idx[l,seed]
                x,y=[contacts([p]).get((seed,t,i)) for p in pair]
                require(x is not None and x[8]>10,'Früherer Fall')
                pos=(seed-pair[0]['config']['von'])*150+t
                s=pair[1]['data']['movement35']['status'][pos-1:pos+1]
                state='kein Paar' if not y else 'unter Grenze' if y[8]<=10 else 'weiter auffällig'
                yield [origin,l,seed,t,i,round(x[8],4),round(y[8],4) if y else '',state,*s]
def write(f,header,lines):
    with f.open('w') as out:
        w=csv.writer(out,delimiter='\t',lineterminator='\n');w.writerow(header.split());w.writerows(lines)
def export(root,dest):
    groups=list(rows(root))
    write(dest/'Bilanz.tsv','Serie Stufe Version Takte Paare Bodennah Nah_ueber10 Nah_Max_mm Mitte_ueber10 Alle_ueber10 Davon_45Grad Alle_Max_mm Abstand_ueber15 Abstand_Max_mm Flugproben Unter_minus0.1 Tiefster_mm Landung_ueber10 Landung_Max_mm Gemeinsam Nur_hier Gemeinsam_ueber10 Gemeinsam_nur_in_dieser_Version_ueber10 Standtakte_Pfoten Ohne_Stand Begrenzte_Takte Drehstopps Nah_alle Nah_alle_ueber10 Davon_Wechsel_oder_frei Laengste_Begrenzung Laengste_ohne_Stand Nah_alle_Max_mm Nah_Summe_Maxima_mm',metrics(groups))
    c=list(cases(groups,root));require(len(c)==len(set(tuple(y[1:5]) for y in c))==37,'37 Fälle')
    write(dest/'Register.tsv','Erstmals Stufe Folge Takt Pfote R34_mm R35_mm Befund Maske_vorher Maske_jetzt',c)
    delta=sorted(x for _,_,g in groups for x in deltas(g))
    print('Fallregister',Counter(y[7] for y in c))
    print('Rumpfdifferenz in Grad, alle Takte',len(delta),'p95 / p99 / Maximum',*[round(delta[math.ceil(p*len(delta))-1],4) for p in [.95,.99,1]])
if __name__=='__main__':export(Path(sys.argv[1]),Path(sys.argv[2]))
