"""Independent bounded path enumeration for CND-012 (standard library)."""
from itertools import product
from functools import lru_cache
import json
from pathlib import Path

STATES = ('APPROVED', 'OBSERVED', 'ACCEPTED', 'REVIEWED', 'DISPUTED', 'REVOKED')
BASE = {'APPROVED':3,'OBSERVED':2,'ACCEPTED':1,'REVIEWED':0,'DISPUTED':3,'REVOKED':0}

@lru_cache(None)
def paths(state, disputes):
    if state == 'REVOKED':
        return ((),)
    p = {'APPROVED': [('withdraw','REVOKED'),('observe','OBSERVED')],
         'OBSERVED': [('accept','ACCEPTED')],
         'ACCEPTED': [('review','REVIEWED')],
         'REVIEWED': [], 'DISPUTED': [('observe','OBSERVED')]}[state]
    out = [()] if state == 'REVIEWED' else []
    for event, next_state in p:
        out.extend((event,)+tail for tail in paths(next_state, disputes))
    if disputes and state in ('OBSERVED','ACCEPTED','REVIEWED'):
        out.extend(('dispute',)+tail for tail in paths('DISPUTED', disputes-1))
    return tuple(out)

def fits(path, count, reserved):
    for event in path:
        if count >= 24 or (reserved and count >= 23 and event != 'dispute'):
            return False
        count += 1
    return True

def run():
    rows=[]; checks=0; traces=0
    for state, k in product(STATES, range(4)):
        traceset=paths(state,k)
        traces+=len(traceset)
        r=max(map(len,traceset))
        assert r == (0 if state=='REVOKED' else BASE[state]+4*k)
        checks+=1
        for count, reserved in product(range(25),(True,False)):
            actual=all(fits(p,count,reserved) for p in traceset)
            expected=r==0 or count+r<=(23 if reserved else 24)
            assert actual==expected,(state,k,count,reserved)
            checks+=1
            rows.append([state,k,count,reserved,r,actual])
    return {'rows':rows,'checks':checks,'paths':traces}

if __name__=='__main__':
    result=run()
    path=Path(__file__).with_name('results.json')
    if path.exists():
        assert result['rows']==json.loads(path.read_text())['rows']
    print(json.dumps({'rows':len(result['rows']),'checks':result['checks'],'paths':result['paths'],'retained_match':path.exists()}))
