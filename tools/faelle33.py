"""Join individual contact pairs by series, level, sequence, tick and paw."""
import csv,sys,math
from pathlib import Path
from bilanz33 import load,R32,R33,R34,plans,require

def compare(root,current=False):
    hashes=[R33,R34] if current else [R32,R33]
    prev,now=('R33','R34') if current else ('R32','R33')
    for name,suffix,plan,levels in plans(current):
        a,b=[load(root/(key+suffix+'.jsonl'),h,plan,levels) for key,h in zip(['old','new'],hashes)]
        for key in sorted(a):
            src,dst=a[key],b[key]
            require(all(src[j]==dst[j] for j in ('config','browser','version','size','factor')),'Reihe')
            require(src['data']['bahn']==dst['data']['bahn'],'Bahn')
            first,last=[{tuple(x[:3]):x for x in g['data']['sole32']} for g in (src,dst)]
            for event in sorted(set(first)|set(last)):
                x,y=first.get(event),last.get(event)
                if x and y and max(x[8],y[8])<=10:continue
                status=('nur '+now if x is None else 'nur '+prev if y is None else
                        'neu' if x[8]<=10 else 'entfallen' if y[8]<=10 else 'beide')
                def values(p):
                    if p is None:return ['']*6
                    return [round(p[8],6),p[13],round(p[14],4),round(p[15],4),
                            '' if p[10] is None else round(p[10],6),round(math.degrees(p[12]),4)]
                c=src['config']
                yield [status,name,key[0],c['wo'],c['art'],*event,*values(x),*values(y)]

if __name__=='__main__':
    current='--r34' in sys.argv
    versions=('R33','R34') if current else ('R32','R33')
    rows=list(compare(Path(sys.argv[1]),current))
    rank=['neu','beide','entfallen','nur '+versions[1],'nur '+versions[0]]
    rows.sort(key=lambda x:(rank.index(x[0]),-(x[14] or x[8] or 0)))
    out=csv.writer(sys.stdout,delimiter='\t',lineterminator='\n')
    out.writerow('Status Serie Stufe Gebiet Aktion Folge Takt Pfote'.split()+
                 [v+'_'+k for v in versions for k in 'Max_mm Punkt Vorher_mm Nachher_mm NahMax_mm Grad'.split()])
    out.writerows(rows)
