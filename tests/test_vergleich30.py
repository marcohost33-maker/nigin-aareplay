import sys
from copy import deepcopy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from vergleich30 import verify,read,require

def check(path,browser):
    first,pair,changed,reset=[read(path/(browser+'-'+x+'.json')) for x in ['basis','paar','licht','wechsel']]
    require(first['first']==pair['first']==changed['first'] and reset['first']==changed['second'],'Referenz')
    require([verify(d)[0] for d in [first,pair,changed,reset]]==['Einzellauf','','Licht','Einzellauf'],'Abfolge')
    n=0
    for original,keys,value in [
        (first,['comparison'],{}),(pair,['second','profile','animal'],'cat'),
        (pair,['first','rows',0,'work',0],0),(pair,['second','rows',0,'p95'],-2),
        (pair,['first','rows',1,'size'],'1 × 1'),(pair,['second','rows',0,'median'],0),
        (pair,['first','rows',0,'mode'],'unknown'),(pair,['second','rows',0,'view'],'Weitblick'),
        (pair,['comparison','rows',0,'short'],1),(pair,['comparison','rows',0,'deltaPct'],-999),
        (pair,['comparison','rows',0,'before'],True),(pair,['version'],'R29'),
        (changed,['comparison','reason'],''),(changed,['comparison','rows'],pair['comparison']['rows'])]:
        d=deepcopy(original)
        obj=d
        for k in keys[:-1]:
            obj=obj[k]
        obj[keys[-1]]=value
        try:
            verify(d)
        except ValueError:
            n+=1
        else:
            raise RuntimeError('Übersehen '+str(keys))
    print(browser,len(pair['comparison']['rows']),'Vergleichszeilen, 4 gültige Exporte und',n,'Fehler erkannt')

for browser in sys.argv[2:] or ('chromium','firefox','webkit'):
    check(Path(sys.argv[1]),browser)
