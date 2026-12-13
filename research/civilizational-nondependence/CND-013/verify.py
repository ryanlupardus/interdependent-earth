"""Independent fraction-based reference for CND-013. Fictional inputs only."""
from itertools import product
from fractions import Fraction
import json
from pathlib import Path

q=(5,10,15,20)
base=tuple(n*6000+1000 for n in q)
offers={1:(5500,10000,20,200),2:(5700,4000,10,200)}

def allocate(n,ids):
    shares=[Fraction(n*q[i],sum(q[i] for i in ids)) for i in ids]
    floors=[int(x) for x in shares]
    order=sorted(range(len(ids)),key=lambda j:(-(shares[j]-floors[j]),ids[j]))
    for j in order[:n-sum(floors)]: floors[j]+=1
    return floors

def classify(profile):
    costs=list(base);stress=list(base);ok=True;safe=True
    for k,(unit,freight,minimum,maximum) in offers.items():
        ids=[i for i,v in enumerate(profile) if v==k]
        if not ids: continue
        weight=sum(q[i] for i in ids)
        if len(ids)<2 or not minimum<=weight<=maximum:ok=False;safe=False
        for i,delivery,contingency in zip(ids,allocate(freight,ids),allocate(3000+50*weight,ids)):
            costs[i]=q[i]*unit+delivery+200
            stress[i]=costs[i]+contingency
        ok=ok and all(costs[i]<=base[i] for i in ids) and sum(base[i]-costs[i] for i in ids)>0
        safe=safe and all(stress[i]<=base[i] for i in ids) and sum(base[i]-stress[i] for i in ids)>0
    return ok,ok and safe,costs,stress

if __name__=="__main__":
    rows={p:classify(p) for p in product(range(3),repeat=4)}
    valid=[p for p,r in rows.items() if r[1]]
    base_ok=[p for p,r in rows.items() if r[0]]
    menus=((0,), (0,1), (0,2), (0,1,2))
    guaranteed=[m for m in product(menus,repeat=4) if all(rows[p][1] for p in product(*m))]
    assert len(rows)==81 and len(base_ok)==27 and len(valid)==17
    assert sum(1 in p and 2 in p for p in base_ok)==5
    assert sum(1 in p and 2 in p for p in valid)==0
    assert len(guaranteed)==1
    assert all({p[i] for p in valid}=={0,1,2} for i in range(4))
    path=Path(__file__).with_name("results.json")
    if path.exists():
        retained=json.loads(path.read_text())
        for p,row in rows.items():
            found=next(r for r in retained["rows"] if tuple(r["profile"])==p)
            assert (found["baseOK"],found["stressOK"],found["costs"],found["stress"])==row
        for m in retained["menuAudit"]:
            choices=[tuple(k for k in range(3) if mask & (1<<k)) for mask in m["m"]]
            assert m["guaranteed"]==all(rows[p][1] for p in product(*choices))
    print(json.dumps({"profiles":len(rows),"base":len(base_ok),"stress":len(valid),"guaranteedMenus":len(guaranteed),"baseProfiles":["".join(map(str,p)) for p in base_ok],"stressProfiles":["".join(map(str,p)) for p in valid],"retainedCompared":path.exists()}))
