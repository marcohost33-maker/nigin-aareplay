"""Offline comparison with full swing, stance and support tracks."""
from pathlib import Path
import csv,json,sys,hashlib,base64
from bilanz35 import R34,R35,require
root=Path(sys.argv[1])
cases=[]
full=[]
for tag,digest in [('old',R34),('new',R35)]:
    records={}
    for line in (root/('spur'+tag+'.jsonl')).read_text().splitlines():
        o=json.loads(line)
        require(o['hash']==digest and [t['n'] for t in o['frames']]==list(range(150)),'Datei und Takte')
        records[o['size'],o['von']]=o['frames']
    require(len(records)==18,'Spuren')
    full.append(records)
def add(label,size,seq,paw,tick,mesh=False):
    tracks=[]
    for records in full:
        frames=records[size,seq]
        tracks.append([[p['maxPoint' if mesh else 'distance'],p['gap'],p['twist'],p['stance'],p['nearPoint'],
            [i for i,x in enumerate(f['paws']) if x['stance']],f['air']] for f in frames for p in [f['paws'][paw]]])
    cases.append([label,size,seq,paw,tick,tracks])
    return tracks
for s,p,t,l in [(4867,1,15,'Stufe · Landung'),(3923,3,109,'Wende · Richtungswechsel'),(1903,1,81,'Hang · Beinstellung')]:add(l,10,s,p,t)
for l,s,f,p,t in [('Anhalten an der Stufe',4,6401,2,120),('Kante am Hang',10,7352,1,19)]:
    a,b=add(l,s,f,p,t)
    require((s==4 or (a[t][1]>15 and a[t][3])) and abs(b[t][1])<5 and b[t][3],'Standhöhe')
for i,r in enumerate(csv.DictReader(Path(sys.argv[3]).open(),delimiter='\t')):
    s,f,t,p=[int(r[k]) for k in ('Stufe','Folge','Takt','Pfote')]
    a,b=add(f'Kontakt {i+1:02d}',s,f,p,t,True)
    for track,version in [(a,'R34'),(b,'R35')]:
        val=r[version+'_mm']
        require(bool(val)==all(x[3] and not x[6] for x in track[t-1:t+1]),'Paar '+str((f,t,p)))
        if val:require(abs(float(val)-track[t][0])<0.001,'Weg '+str((f,t,p)))
require(len(cases)==42,'Fallzahl')
template=Path(__file__).with_suffix('.html').read_text()
s=template.replace('/*RAW*/',json.dumps(cases,allow_nan=False,separators=(',',':')))
for tag in ['style','script']:
    code=s.split('<'+tag+'>')[1].split('</'+tag+'>')[0]
    s=s.replace('HASH_'+tag,base64.b64encode(hashlib.sha256(code.encode()).digest()).decode())
Path(sys.argv[2]).write_text(s)
