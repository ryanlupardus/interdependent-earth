import json, platform
from copy import deepcopy
from graph import digest, fixture, reseal, discover, portfolio

checks=[]
def test(name, f):
    f(); checks.append(name)
def check(x):
    assert x

def run(d, indexed=True): return discover(d,digest(d),indexed)
def result(d): return run(d)['candidates']
def offer(d,k): return next(x for x in d['offers'] if x['id']==k)
def fails(d,msg,pin=None):
    try: discover(d,pin or digest(d))
    except ValueError as e: assert str(e)==msg
    else: raise AssertionError('unexpected pass')

d=fixture(); g=run(d); flat=run(d,False); p=portfolio(d,digest(d))
test('four structurally matched bundles',lambda:check(len(g['candidates'])==4))
test('equal information flat scan agrees exactly',lambda:check({k:v for k,v in g.items() if k!='offerChecks'}=={k:v for k,v in flat.items() if k!='offerChecks'}))
test('all four inputs and five plus need provenance',lambda:check(all(len(x['uses'])==4 and len(x['sources'])==6 and len(x['derivedFrom'])==6 for x in g['candidates'])))
test('one shared machine prevents simultaneous service',lambda:check(p['maximumSimultaneousNeeds']==1 and len(p['maximalByCount'])==4 and p['feasibleCombinations']==5))
test('residual mass exposed, no diversion claim',lambda:check(all(x['residualKg']==10 and x['realBenefitStatus']=='NOT_ESTABLISHED' for x in g['candidates'])))
test('no authority granted',lambda:check(all(x['authority']=='NONE' for x in g['candidates']) and p['authority']=='NONE'))
for key in ['paper-a','paper-b','pickup','machine','labor']:
    def remove(k=key):
        x=fixture(); x['offers']=[o for o in x['offers'] if o['id']!=k]; reseal(x)
        check(len(result(x))==(2 if k.startswith('paper-') else 0))
    test('remove '+key,remove)
def expanded():
    x=fixture(); offer(x,'machine')['capacity']=2; reseal(x); q=portfolio(x,digest(x)); check(q['maximumSimultaneousNeeds']==2 and len(q['maximalByCount'])==2)
test('two machine slots allow two distinct paper lots',expanded)
def cap():
    x=fixture(); offer(x,'pickup')['capacity']=49; reseal(x); check(not result(x))
test('capacity shortfall blocks whole bundle',cap)
def late():
    x=fixture(); offer(x,'machine')['resource']['window']='other'; reseal(x); check(not result(x))
test('nonoverlap in time blocks',late)
def permission():
    x=fixture(); offer(x,'machine')['permission']='no'; reseal(x); check(not result(x))
test('withdrawn offer blocks',permission)
def missing():
    x=fixture(); x['sources']=[s for s in x['sources'] if s['id']!='src-machine']; check(not result(x))
test('missing source blocks',missing)
def dispute():
    x=fixture(); next(s for s in x['sources'] if s['id']=='src-machine')['status']='disputed'; check(not result(x))
test('disputed source blocks',dispute)
def changed():
    x=fixture(); old=digest(x); offer(x,'machine')['capacity']=2; fails(x,'input_pin',old); check(not result(x))
test('stale pin and independently stale source digest',changed)
def wrongsource():
    x=fixture(); next(s for s in x['sources'] if s['id']=='src-machine')['host']='other'; check(not result(x))
test('wrong source scope blocks',wrongsource)
def badmass():
    x=fixture(); x['recipes'][0]['residualKg']=0; reseal(x); fails(x,'mass_balance')
test('unaccounted mass rejects recipe',badmass)
def partial():
    x=fixture(); x['needs'][0]['quantity']=41; reseal(x); check(len(result(x))==2)
test('no unsupported fractional batch',partial)
def duplicate():
    x=fixture(); x['offers'].append(deepcopy(x['offers'][0])); fails(x,'duplicate_record')
test('duplicate record rejects',duplicate)
def alias():
    x=fixture(); o=deepcopy(offer(x,'machine')); o.update(id='machine-alias',source='src-alias'); x['offers'].append(o); reseal(x); fails(x,'duplicate_capacity_pool')
test('duplicate declared physical capacity pool rejects',alias)
def hidden_alias():
    x=fixture(); o=deepcopy(offer(x,'machine')); o.update(id='machine-alias',pool='different-pool',source='src-alias'); x['offers'].append(o); reseal(x); check(portfolio(x,digest(x))['maximumSimultaneousNeeds']==2)
test('negative control: undisclosed physical alias can still pass',hidden_alias)
def invalid():
    x=fixture(); x['mode']='REAL'; fails(x,'mode')
test('real records not admitted',invalid)
def direct():
    x=fixture(); o=deepcopy(offer(x,'paper-a')); o.update(id='direct',pool='pool-direct',source='src-direct',resource=x['needs'][0]['resource'],capacity=40); x['offers'].append(o); reseal(x); check(len(result(x))==6 and portfolio(x,digest(x))['maximumSimultaneousNeeds']==2)
test('direct supply retained alongside conversion',direct)
def reorder():
    x=fixture(); x['offers'].reverse(); x['needs'].reverse(); x['sources'].reverse(); check(result(x)==g['candidates'])
test('input ordering does not change candidates',reorder)
def false_source():
    x=fixture(); offer(x,'machine')['capacity']=2; reseal(x); check(portfolio(x,digest(x))['maximumSimultaneousNeeds']==2)
test('negative control: false first assertion can pass when resealed',false_source)
def parity():
    for c in (0,1,2):
        for kg in (49,50,100):
            for perm in ('yes','no','unknown'):
                x=fixture(); offer(x,'paper-a')['permission']=perm; offer(x,'pickup')['capacity']=kg
                if c==0: x['offers']=[o for o in x['offers'] if o['id']!='machine']
                else: offer(x,'machine')['capacity']=c
                reseal(x); a=run(x); b=run(x,False); check(a['candidates']==b['candidates'] and a['gaps']==b['gaps'])
test('27 fixed variations agree with exhaustive flat scan',parity)
print(json.dumps(dict(python=platform.python_version(),checks=checks,passed=len(checks),fixturePin=digest(d),graph=g,flatOfferChecks=flat['offerChecks'],portfolio=p,realBenefitStatus='NOT_ESTABLISHED'),indent=2,sort_keys=True))
