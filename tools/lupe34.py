"""Build a self-contained, offline viewer from paired contact and frame records."""
from pathlib import Path
import csv,json,sys,hashlib,base64
from bilanz33 import load,series,extra,require,R33,R34
root=Path(sys.argv[1])
def read(name):
    return [json.loads(s) for s in (root/name).read_text().splitlines()]
cases=[]
full=[read(t+'.jsonl') for t in ('traceR33','traceF')]
for idx,paw,tick,label in [(1,1,15,'Stufe · Landung'),(2,3,109,'Wende · Richtungswechsel'),(0,1,81,'Hang · Beinstellung')]:
    left,right=[q[idx] for q in full]
    require(left['von']==right['von'] and left['size']==right['size']==10,'Spuren')
    tracks=[]
    for t in [left,right]:
        require([f['n'] for f in t['frames']]==list(range(150)),'Takte')
        tracks.append([[p['distance'],p['gap'],p['twist'],p['stance']] for f in t['frames'] for p in [f['paws'][paw]]])
    cases.append([label,10,left['von'],paw,tick,tracks])
known=[]
for r in csv.DictReader((root/'Vorversion.tsv').open(),delimiter='\t'):
    if r['Status']=='neu':known.append(tuple(int(r[k]) for k in ('Stufe','Folge','Takt','Pfote')))
require(len(known)==len(set(known))==24,'R33-Fälle')
chosen={(s,f,i) for s,f,n,i in known}
for tag,h in [('old',R33),('new',R34)]:
    lookup={}
    for suf,plan,levels in [('',series,[4,10]),('extra',extra,[4,7,10])]:
        for r in load(root/(tag+suf+'.jsonl'),h,plan,levels).values():
            for x in r['data']['sole32']:
                k=(r['size'],x[0],x[2])
                if k in chosen:lookup.setdefault(k,[None]*150)[x[1]]=[x[8],x[10],x[12],True]
    if tag=='old':ref=lookup
for j,(s,f,t,i) in enumerate(known):
    tracks=[q[s,f,i] for q in (ref,lookup)]
    require(tracks[0][t] is not None,'Ausgangsfall')
    cases.append([f'Kontakt {j+1:02d}',s,f,i,t,tracks])
template=Path(__file__).with_suffix('.html').read_text()
s=template.replace('/*RAW*/',json.dumps(cases,allow_nan=False,separators=(',',':')))
for tag in ['style','script']:
    code=s.split('<'+tag+'>')[1].split('</'+tag+'>')[0]
    s=s.replace('HASH_'+tag,base64.b64encode(hashlib.sha256(code.encode()).digest()).decode())
Path(sys.argv[2]).write_text(s)
