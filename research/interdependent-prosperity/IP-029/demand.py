"""IP-029: exact synthetic decision arithmetic; no orders or forecasts."""
from fractions import Fraction as F
from math import comb
import json

C, B, S, FEE = 7, 12, 1, 30  # INR per unit; per-cycle information fee
Q = tuple(range(0, 101, 10))


def cost(q, d):
    return C*q + B*max(d-q, 0) - S*max(q-d, 0)


def expected(pmf, q):
    assert sum(pmf.values()) == 1 and min(pmf.values()) >= 0
    return sum(p*cost(q,d) for d,p in pmf.items())


def best(pmf, qs=Q, cap=None):
    valid = [q for q in qs if cap is None or
             max((C-S)*max(q-d,0) for d,p in pmf.items() if p) <= cap]
    return min(valid, key=lambda q: (expected(pmf,q),q))


prior = {40:F(1,2),100:F(1,2)}
blind = best(prior)


def signal(a):
    assert 0 <= a <= 1
    # High and low signals equally likely; symmetric conditional accuracy.
    return {'low':{40:a,100:1-a}, 'high':{40:1-a,100:a}}


def assess_signal(a, policy, fee=FEE):
    states=signal(a)
    return F(fee) + sum(expected(pmf,policy[k])/2 for k,pmf in states.items())


frozen = {k:best(p) for k,p in signal(F(4,5)).items()}
blind_cost = expected(prior,blind)
rows=[]
for a in [F(2,5),F(1,2),F(3,5),F(7,10),F(4,5),F(9,10),F(1)]:
    adapted={k:best(p) for k,p in signal(a).items()}
    fc=assess_signal(a,frozen)
    ac=assess_signal(a,adapted)
    rows.append(dict(accuracy=float(a), frozen_cost=float(fc),
                     frozen_gain=float(blind_cost-fc),
                     best_signal_cost=float(ac),
                     optional_information_cost=float(min(blind_cost,ac)),
                     best_quantities=adapted))


def cancellation(common):
    if common:
        return {0:F(1,4),25:F(0),50:F(0),75:F(0),100:F(3,4)}
    return {25*k: F(comb(4,k))*F(3,4)**k*F(1,4)**(4-k) for k in range(5)}


def risk(pmf,q):
    return dict(quantity=q,expected_cost=float(expected(pmf,q)),
                expected_demand=float(sum(d*p for d,p in pmf.items())),
                expected_surplus=float(sum(max(q-d,0)*p for d,p in pmf.items())),
                expected_fallback=float(sum(max(d-q,0)*p for d,p in pmf.items())),
                chance_zero_demand=float(pmf[0]),
                chance_surplus_at_least_75=float(sum(p for d,p in pmf.items() if q-d>=75)),
                worst_stranded_net_cost=max((C-S)*max(q-d,0) for d,p in pmf.items() if p))


lots=tuple(range(0,101,25))
cases={}
for label,common in [('independent',False),('common_shock',True)]:
    p=cancellation(common)
    cases[label]={name:risk(p,q) for name,q in [
        ('produce_announced',100),('min_expected_cost',best(p,lots)),
        ('cap_stranded_300',best(p,lots,300)),('all_fallback',0)]}

checks=[]
def check(name,cond):
    assert cond,name
    checks.append(name)

check('blind optimum',blind==40 and blind_cost==640)
check('frozen signal policy',frozen=={'low':40,'high':100})
check('accurate signal gross cost',assess_signal(F(4,5),frozen,0)==556)
check('accurate signal net gain',blind_cost-assess_signal(F(4,5),frozen)==54)
check('uninformative frozen signal loss',blind_cost-assess_signal(F(1,2),frozen)==-45)
check('break even accuracy',assess_signal(F(7,11),frozen)==blind_cost)
check('inverted signal cannot force production',rows[0]['optional_information_cost']<=640)
check('adapted policy no worse excluding information fee',all(assess_signal(F(i,100),{k:best(p) for k,p in signal(F(i,100)).items()},0)<=blind_cost for i in range(101)))
check('closed form frozen expected cost across 101 points',all(assess_signal(F(i,100),frozen)==820+FEE-330*F(i,100) for i in range(101)))
check('equal means',all(sum(d*p for d,p in cancellation(k).items())==75 for k in [False,True]))
check('independent cost optimum',best(cancellation(False),lots)==75)
check('common shock cost optimum',best(cancellation(True),lots)==100)
check('zero-demand probabilities',cancellation(False)[0]==F(1,256) and cancellation(True)[0]==F(1,4))
check('surplus tail at full production',sum(p for d,p in cancellation(False).items() if d<=25)==F(13,256) and sum(p for d,p in cancellation(True).items() if d<=25)==F(1,4))
check('shared shock cap binds',best(cancellation(True),lots,300)==50)
check('common shock expected costs',expected(cancellation(True),100)==675 and expected(cancellation(True),50)==F(1575,2))
check('full service material accounting',all(min(q,d)+max(d-q,0)==d and min(q,d)+max(q-d,0)==q for q in range(101) for d in range(101)))
check('risk cap both regimes',all(cases[k]['cap_stranded_300']['worst_stranded_net_cost']<=300 for k in cases))
check('fallback comparator',all(expected(cancellation(k),0)==900 for k in [False,True]))
print(json.dumps(dict(mode='SYNTHETIC_EXACT_ONLY',checks=checks,
    unit_costs=dict(early=C,fallback=B,salvage=S,information_fee=FEE),
    blind_quantity=blind,blind_cost=int(blind_cost),frozen_policy=frozen,
    break_even_accuracy=float(F(7,11)),signal_rows=rows,cancellation=cases,
    realBenefitStatus='NOT_ESTABLISHED'),indent=2))
