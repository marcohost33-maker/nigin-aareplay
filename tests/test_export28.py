"""Compare the real browser exports and challenge validation with damaged copies."""
import json
import sys
from copy import deepcopy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from zeiten28 import verify,read,unique,reject

def must_fail(f):
    try:
        f()
    except (ValueError,TypeError,KeyError):
        return
    raise RuntimeError('Falscher Datensatz angenommen')

def check(directory,engines=('chromium','firefox','webkit')):
    reference={}
    examples=0
    for engine in engines:
        for tag in ('fertig','abbruch'):
            d=read(directory/(engine+'-'+tag+'.json'))
            s=verify(d)
            if s['vollstaendig']!=(tag=='fertig') or s!=reference.setdefault(tag,s):
                raise ValueError('Unterschiedliche Gegenrechnungen')
            if tag=='fertig':
                continue
            for path,v in [
                ('session28.bins.0',False), ('session28.peakMs',251), ('session28.maxStreak50',7),
                ('session28.over50',5),('trial.complete',True),('trial.complete',0),
                ('activeSeconds',100),('frames',8),('fullIntervalsMs.1',-1),
                ('trial.all.p95Ms',50),('trial.blocks.0.frames',0),('trial.target',30),
                ('fullIntervalsMs.0',True),('fullIntervalsMs.0',float('nan')),
                ('fullIntervalsMs.0',float('inf')),('version','Aareplay-R27'),('intervalsMs.2',51),
                ('windowSize',0),('session28.upperMs.1',21),('over250ms',True),
                ('fullIntervalsMs',d['fullIntervalsMs'][:-1]),('fullIntervalsMs',None),
                ('session28.schema','unbekannt'),
                ('trial.quality29.stop','target'),('trial.quality29.over50',1),
                ('trial.quality29.over34',2),('trial.quality29.sparseMinutes',0),
                ('trial.quality29.lateMs',0),('trial.quality29.over50',False),
                ('trial.switched',0),('trial.variable',False),('trial.animal','X'),('trial.turnDegrees',-1),
                ('trial.metres',-1),('trial.all.cpu',10),('trial.blocks.0.cpu',True),
                ('trial.all.meanCPU',[1]),('autoChanges',-1),('mode','frei'),
                ('version','Aareplay-R28')]:
                copy=deepcopy(d);t=copy
                fields=[int(k) if k.isdigit() else k for k in path.split('.')]
                for k in fields[:-1]:
                    t=t[k]
                t[fields[-1]]=v
                must_fail(lambda:verify(copy));examples+=1
        full=read(directory/(engine+'-7600.json'))
        # Only a bounded ring is exported in this mode. It is never a full trial.
        must_fail(lambda:verify(full))
        a=full['session28']
        if full['windowSize']!=3600 or full['frames']!=7600 or a['over50']!=1600 or full['over50Window']!=0:
            raise ValueError('Falsche Langzeit- oder Fensterzahl')
    for text in ('{"a":1,"a":1}','[NaN]','[Infinity]'):
        must_fail(lambda:json.loads(text,parse_constant=reject,object_pairs_hook=unique))
    print(reference)
    print(examples,'gezielte Ablehnungen,',len(engines),'reine Fenster und 3 JSON-Gegenproben')
if __name__=='__main__':
    if len(sys.argv)==2:
        check(Path(sys.argv[1]))
    elif len(sys.argv)==3 and sys.argv[2] in ('chromium','firefox','webkit'):
        check(Path(sys.argv[1]),[sys.argv[2]])
    else:
        raise SystemExit('Verzeichnis [chromium|firefox|webkit]')
