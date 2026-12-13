"""Independent CND-005 finite-grid checker; standard-library Python."""
import itertools
import json
from pathlib import Path

D = {'legacy':(0,(5,5),2,12,8,True), 'lean':(1,(5,5),0,8,4,False), 'open':(1,(5,5),2,10,7,True), 'preload':(2,(7,7),0,13,5,True)}
S = {'separate':[(5,5),(7,5),(5,7)], 'joint':[(5,5),(7,5),(5,7),(7,7)]}
rows=[]
for name,shocks in S.items():
    for budget in range(8,21):
        for hours in range(5,13):
            for design,(now,base,reserve,fixed,lab,refusal) in D.items():
                best=None
                for final_reserve in range(reserve,3):
                    restored=final_reserve-reserve
                    for mask in range(4):
                        modules=(mask&1,(mask>>1)&1)
                        for scale in itertools.product(range(3), repeat=2):
                            future=sum(modules)
                            additions=sum(scale)
                            cost=fixed+[0,4,7][restored]+3*(future+additions)
                            labor=lab+2*restored+future+additions
                            if cost>budget or labor>hours:
                                continue
                            caps=tuple(base[i]+scale[i]+2*modules[i] for i in range(2))
                            if not all(any(caps[0]+k>=a and caps[1]+final_reserve-k>=b for k in range(final_reserve+1)) for a,b in shocks):
                                continue
                            value=(future,cost,labor)
                            if best is None or value<best:
                                best=value
                values=[best[0],now+best[0],best[1],best[2]] if best is not None else [None]*4
                rows.append([name,budget,hours,design,*values,refusal])
encoded=json.dumps(rows,separators=(',',':')).encode('ascii')
h=2166136261
for c in encoded:
    h=((h^c)*16777619)&0xffffffff
retained=json.loads(Path(__file__).with_name('results.json').read_text(encoding='utf-8'))
assert len(rows)==832
assert rows==retained['grid'], 'Exact grid disagreement'
assert f'{h:08x}'==retained['checksum']
print(f'rows={len(rows)} feasible={sum(r[4] is not None for r in rows)} checksum={h:08x}; exact retained grid matched')
