"""Separate arithmetic implementation, not a quote/provenance verifier.
Usage: node test.cjs /tmp/cases.json; python manual.py /tmp/cases.json
"""
import json, sys
from fractions import Fraction
from math import ceil

def extra(row, p):
    return dict(cash=sum(row['cash'].values()),
                paid=ceil(Fraction(row['paidMinutes'] * p['paidRate'], 60)),
                unpaid=ceil(Fraction(row['unpaidMinutes'] * p['unpaidRate'], 60)))

def apportion(amount, buyers):
    # Fraction-based independent calculation; tie by buyer ID.
    q = sum(b['kg'] for b in buyers)
    shares = {b['id']: Fraction(amount * b['kg'], q) for b in buyers}
    allocations = {k: int(v) for k, v in shares.items()}
    order = sorted(shares, key=lambda k: (-(shares[k] - allocations[k]), k))
    for k in order[:amount - sum(allocations.values())]:
        allocations[k] += 1
    assert sum(allocations.values()) == amount
    return allocations

def price(q):
    return q['kg'] * q['unitPaise'] + sum(q['charges'].values())

def calculate(c, p):
    buyers = c['buyers']
    offers = sorted([dict(id=q['id'], amount=price(q)) for q in c['offers']], key=lambda q: (q['amount'], q['id']))
    q = sum(b['kg'] for b in buyers)
    shared = extra(c['shared'], p)
    quote = apportion(offers[0]['amount'], buyers)
    shares = {k: apportion(v, buyers) for k, v in shared.items()}
    stress = apportion(p['stressFixedPaise'] + q * p['stressPerKgPaise'], buyers)
    lines = []
    for b in sorted(buyers, key=lambda b:b['id']):
        k = b['id']
        ordinary = extra(b['ordinaryExtra'], p)
        ordinary['cash'] += price(b['ordinary'])
        pooled = extra(b['pooledExtra'], p)
        pooled['cash'] += quote[k]
        for part in shares:
            pooled[part] += shares[part][k]
        a,z = sum(ordinary.values()),sum(pooled.values())
        lines.append(dict(id=k,kg=b['kg'],ordinaryParts=ordinary,pooledParts=pooled,
                          ordinary=a,pooled=z,cashDifference=ordinary['cash']-pooled['cash'],
                          baseDifference=a-z,stressDifference=a-z-stress[k]))
    net=sum(l['baseDifference'] for l in lines)
    stressed=sum(l['stressDifference'] for l in lines)
    passed=net>0 and stressed>0 and all(l['baseDifference']>=0 and l['stressDifference']>=0 for l in lines)
    return dict(week=c['week'],status='COMPARABLE_PASS' if passed else 'COMPARABLE_FAIL',kg=q,
                selected=offers[0]['id'],offers=offers,sharedPaise=sum(shared.values()),lines=lines,
                baseDifference=net,stressDifference=stressed)

def main(path):
    cases=json.load(open(path,encoding='utf-8'))
    cycles=lines=pass_count=fail_count=0
    for case in cases:
        p=case['input']['policy']; expected=case['result']
        for c,r in zip(case['input']['cycles'],expected['rows'],strict=True):
            if c['state']=='NO_OFFER':
                assert r==dict(week=c['week'],status='NO_OFFER',reason=c['reason'])
                continue
            a=calculate(c,p)
            assert a==r, (a,r)
            cycles+=1; lines+=len(a['lines'])
            pass_count+=a['status']=='COMPARABLE_PASS'
            fail_count+=a['status']=='COMPARABLE_FAIL'
    print(json.dumps(dict(cases=len(cases),comparableCycles=cycles,buyerLines=lines,passingCycles=pass_count,failingCycles=fail_count,allArithmeticMatched=True,scope='Arithmetic only; same specifications, same author, no independent human reviewer'),indent=2))
if __name__=='__main__':main(sys.argv[1])
