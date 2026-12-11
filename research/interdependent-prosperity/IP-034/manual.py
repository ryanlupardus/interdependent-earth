"""Separate arithmetic worksheet for IP-034's retained fictional fixture."""
import json
from fractions import Fraction
from pathlib import Path

r = json.loads(Path(__file__).with_name('results.json').read_text())
assert r['mode'] == 'SYNTHETIC_ONLY'
# Reconstruct from the specified example, not from calculated totals.
kg = [5, 10, 15, 20]
ordinary = [k*6000+1000 for k in kg]
freight = [k*200 for k in kg]
expenses = [k*5500+f+200+(3000 if i==0 else 0)
            for i,(k,f) in enumerate(zip(kg,freight))]
wages = [0, 2000, 0, 0]
paid = [expenses[0], expenses[1]+1000, expenses[2], expenses[3]//2]
time = [10, 15, 5, 0]
value = [int(Fraction(m*12000,60)) for m in time]
incurred = [x+y for x,y in zip(expenses,wages)]
full = [x+y for x,y in zip(incurred,value)]
gain = [x-y for x,y in zip(ordinary,full)]
liabilities = [x-y for x,y in zip(incurred,paid)]
need = sum(-x for x in gain if x<0)
transfer = [2700,1200,-int(Fraction(need*2,5)),-int(Fraction(need*3,5))]
expected = dict(baselineQuotedPaise=ordinary,legacyIncurredPaise=expenses,
                sharedFreightPaise=freight,wageIncurredPaise=wages,
                cashPaidPaise=paid,unpaidMinutes=time,unpaidValuePaise=value,
                incurredPaise=incurred,fullModeledPaise=full,
                differencePaise=gain,outstandingPaise=liabilities)
for field,values in expected.items():
    assert [l[field] for l in r['result']['lines']]==values,field
    assert r['result']['totals'][field]==sum(values),field
assert [t['transferPaise'] for t in r['result']['remedy']['transfers']]==transfer
assert sum(transfer)==0 and r['result']['remedy']['settledPaise']==0
assert [t['conditionalAfterPaise'] for t in r['result']['remedy']['transfers']]==[x+y for x,y in zip(gain,transfer)]
print(json.dumps({'status':'MATCH_SYNTHETIC_WORKSHEET','households':4,'costFields':len(expected),'groupDifferencePaise':sum(gain),'outstandingPaise':sum(liabilities),'conditionalRemedyPaise':need,'settledRemedyPaise':0},indent=2))
