import json, platform
from copy import deepcopy
from capability import demo, digest, screen, reseal

checks=[]
def check(name,ok):
    assert ok,name
    checks.append(name)
def run(d,p,s=None): return screen(d,digest(d),p,digest(p),s)
def row(r,*ids): return next(x for x in r['rows'] if x['options']==sorted(ids))
def rejected(name,d,p,reason,dp=None,pp=None):
    try: screen(d,dp or digest(d),p,pp or digest(p))
    except ValueError as e: check(name,str(e)==reason)
    else: raise AssertionError(name)
def offer(d,k): return next(o for o in d['offers'] if o['id']==k)

d,p=demo(); frozen=deepcopy(d); base=run(d,p)
check('upstream input unchanged',d==frozen)
check('baseline full service with outside fallback',row(base)['maximumLocal']==1 and row(base)['leastCost']==110000 and row(base)['outsideAtLeastCost']==1)
check('one rented slot unlocks second need and saves INR180',row(base,'rent-slot')['maximumLocal']==2 and row(base,'rent-slot')['leastCost']==92000 and row(base,'rent-slot')['differenceVsNoExpansion']==18000)
check('ownership capacity unlock does not justify full cost',row(base,'own-slot')['maximumLocal']==2 and row(base,'own-slot')['leastCost']==120000)
check('same pool alternatives mutually exclusive',not any({'rent-slot','own-slot'}<=set(r['options']) for r in base['rows']))
check('irrelevant capacity additions unlock nothing',row(base,'extra-labor')['maximumLocal']==row(base,'extra-pickup')['maximumLocal']==1)
check('rent is least cost option in fictional base',base['bestCostOptions']==['rent-slot'])
check('minimal physical unlocks separate from costs',base['minimalUnlocks']==[['own-slot'],['rent-slot']])
stress=run(d,p,{'rent-slot':20000})
check('higher marginal premium reverses preference',stress['bestCostOptions']==[] and row(stress,'rent-slot')['leastCost']==110000 and row(stress,'own-slot')['leastCost']==120000)
try: run(d,p,{'unknown-option':1})
except ValueError as e: check('stress must name a declared option',str(e)=='stress_scope')
else: raise AssertionError('stress scope')
q=deepcopy(p); q['demand']['need-b']='hypothetical'; weak=run(d,q)
check('hypothetical need does not justify expansion',weak['active']==['need-a'] and weak['hypothetical']==['need-b'] and weak['bestCostOptions']==[] and weak['minimalUnlocks']==[])
q['demand']['need-a']='hypothetical'; no=run(d,q)
check('no stipulated demand yields zero baseline cost',row(no)['leastCost']==0 and no['bestCostOptions']==[])
x=deepcopy(d); offer(x,'labor')['capacity']=60; reseal(x); joint=run(x,p)
check('two bottlenecks make each single addition insufficient',row(joint,'rent-slot')['maximumLocal']==row(joint,'extra-labor')['maximumLocal']==1)
check('complementary capacity changes unlock jointly',row(joint,'extra-labor','rent-slot')['maximumLocal']==2 and row(joint,'extra-labor','rent-slot')['leastCost']==98000)
check('minimal joint sets retained',joint['minimalUnlocks']==[['extra-labor','own-slot'],['extra-labor','rent-slot']])
check('joint action selected on cost not graph edge count',joint['bestCostOptions']==['extra-labor','rent-slot'])
x=deepcopy(d); offer(x,'machine')['permission']='unknown'; reseal(x); rejected('cannot turn unknown permission into capacity',x,p,'option_evidence')
x=deepcopy(d); next(s for s in x['sources'] if s['id']=='src-machine')['status']='disputed'; rejected('disputed capacity cannot be expanded',x,p,'option_evidence')
x=deepcopy(d); x['needs'][0]['permission']='no'; reseal(x); rejected('stipulated label cannot override need permission',x,p,'demand_evidence')
x=deepcopy(d); offer(x,'machine')['capacity']=2; rejected('mutated dataset rejected',x,p,'input_pin',dp=digest(d))
q=deepcopy(p); q['outside']['need-b']=1; rejected('mutated comparator rejected',d,q,'policy_pin',pp=digest(p))
q=deepcopy(p); del q['rates']['labor']; rejected('missing labor cost rejected',d,q,'cost_coverage')
q=deepcopy(p); del q['outside']['need-b']; rejected('missing fallback cost rejected',d,q,'cost_coverage')
q=deepcopy(p); q['options'][0]['fixed']=-1; rejected('negative cost rejected',d,q,'integer')
q=deepcopy(p); q['mode']='REAL'; rejected('real mode rejected',d,q,'mode')
q=deepcopy(p); q['options'].append(deepcopy(q['options'][0])); rejected('duplicate option rejected',d,q,'duplicate_option')
q=deepcopy(p); q['outside']={k:35000 for k in q['outside']}; cheap=run(d,q)
check('cheaper existing fallback wins despite physical unlock',row(cheap)['leastCost']==70000 and cheap['bestCostOptions']==[] and row(cheap,'rent-slot')['maximumLocal']==2 and row(cheap,'rent-slot')['localAtLeastCost']==0)
check('no authority and no real benefit',all(r['authority']=='NONE' and r['realBenefitStatus']=='NOT_ESTABLISHED' for r in (base,stress,weak,joint,cheap)))
# Closed-form oracle for this two-need symmetric fixture with only machine expanded.
for outside in (30000,40000,50000,70000,90000):
    for premium in (0,12000,30000,50000):
        q=deepcopy(p); q['outside']={k:outside for k in q['outside']}; q['options']=[dict(id='rent-slot',offer='machine',extra=1,fixed=0,premium=premium)]
        rr=run(d,q)
        assert row(rr)['leastCost']==min(2*outside,40000+outside)
        assert row(rr,'rent-slot')['leastCost']==min(2*outside,40000+outside,80000+premium)
check('20 symmetric cost cases match closed-form oracle',True)
print(json.dumps(dict(python=platform.python_version(),passed=len(checks),checks=checks,base=base,stress=stress,weakDemand=weak,joint=joint,cheapFallback=cheap),sort_keys=True,separators=(',',':')))
