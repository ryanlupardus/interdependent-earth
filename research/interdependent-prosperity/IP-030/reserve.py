"""IP-030: exact fictional reserve accounting; no real fund or insurance."""
from fractions import Fraction as F
from itertools import product
import json

N,T,LOSS,OPEN,ADD=4,3,600,300,100
MASKS=tuple(product((0,1),repeat=N))
IND={m:F(1,4)**sum(m)*F(3,4)**(N-sum(m)) for m in MASKS}
COMMON={(0,)*N:F(3,4),(1,)*N:F(1,4)}
POLICIES=('individual','pool_free','pool_fee','pool_delayed','pool_missed')


def simulate(path,policy,opening=OPEN):
    personal=policy=='individual'
    fee=60 if policy in ('pool_fee','pool_delayed','pool_missed') else 0
    cash=[F(opening)]*N if personal else [F(opening*N)]
    unpaid=[F(0)]*N
    gross=F(0); paid=F(0); admin=F(0); additions=F(0)
    for mask in path:
        claims=[LOSS*x for x in mask]; due=sum(claims); gross+=due
        delayed=policy=='pool_delayed'
        incoming=(N-1)*ADD if policy=='pool_missed' else N*ADD
        if not delayed:
            cash=[x+ADD for x in cash] if personal else [cash[0]+incoming]
            additions+=incoming
        # Fee must be paid from cash actually available, never borrowed.
        if not personal:
            actual_fee=min(fee,cash[0]); cash[0]-=actual_fee; admin+=actual_fee
        if personal:
            payouts=[min(c,l) for c,l in zip(cash,claims)]
            cash=[c-p for c,p in zip(cash,payouts)]
        else:
            total=min(cash[0],due)
            payouts=[total*F(l,due) if due else F(0) for l in claims]
            cash[0]-=total
        assert all(0<=p<=l for p,l in zip(payouts,claims))
        assert all(c>=0 for c in cash)
        paid+=sum(payouts)
        unpaid=[u+l-p for u,l,p in zip(unpaid,claims,payouts)]
        if delayed:
            cash[0]+=incoming; additions+=incoming
        assert sum(cash)+paid+admin==opening*N+additions
        assert sum(unpaid)+paid==gross
    return dict(loss=gross,uncovered=sum(unpaid),ending=sum(cash),admin=admin,
                worst_member=max(unpaid),any_uncovered=bool(sum(unpaid)),
                uncovered_1200=sum(unpaid)>=1200)


def paths(cross,temporal):
    pmf=IND if cross=='independent' else COMMON
    if temporal=='persistent':
        return [((m,)*T,p) for m,p in pmf.items()]
    out=[]
    for v in product(pmf,repeat=T):
        p=F(1)
        for m in v:p*=pmf[m]
        out.append((v,p))
    return out


def summary(seq,policy,opening=OPEN):
    assert sum(p for _,p in seq)==1
    acc={k:F(0) for k in ('loss','uncovered','ending','admin','worst_member','any_uncovered','uncovered_1200')}
    worst=F(0)
    for v,p in seq:
        x=simulate(v,policy,opening)
        for k in acc:acc[k]+=p*x[k]
        worst=max(worst,x['uncovered'])
    return {**{k:float(v) for k,v in acc.items()},'max_uncovered':float(worst),'paths':len(seq)}


def run():
    rows=[]; checks=[]
    for cross,temporal in product(('independent','common'),('fresh','persistent')):
        seq=paths(cross,temporal)
        for policy in POLICIES:
            x=summary(seq,policy)
            assert x['loss']==1800
            rows.append(dict(cross=cross,temporal=temporal,policy=policy,**x))
        checks.append('same expected loss: '+cross+'/'+temporal)
        for v,_ in seq:
            a=simulate(v,'individual'); b=simulate(v,'pool_free'); c=simulate(v,'pool_fee'); d=simulate(v,'pool_delayed'); e=simulate(v,'pool_missed')
            assert b['uncovered']<=a['uncovered']
            assert c['uncovered']>=b['uncovered']
            assert d['uncovered']>=c['uncovered']
            assert e['uncovered']>=c['uncovered']
            if cross=='common':assert a==b
        checks.append('pathwise pooling, fee, timing and missed-contribution bounds: '+cross+'/'+temporal)
    # Explicit two histories with same loss, different timing of needs.
    all_hit=(1,)*N; none=(0,)*N
    early=simulate((all_hit,none,none),'pool_free')
    late=simulate((none,none,all_hit),'pool_free')
    assert early['loss']==late['loss']==2400
    assert early['uncovered']==800 and late['uncovered']==0
    checks.append('early vs late common shock: same loss, different cash availability')
    # No-claim histories retain available cash; contributions are not new wealth.
    assert simulate((none,)*T,'pool_free')['ending']==2400
    assert simulate((none,)*T,'pool_fee')['ending']==2220
    assert simulate((none,)*T,'pool_missed')['ending']==1920
    checks.append('no-loss balances retain opening cash plus actual contributions less fees')
    # Full common loss in all three cycles: opening + contributions available.
    assert simulate((all_hit,)*T,'pool_free')['uncovered']==4800
    assert simulate((all_hit,)*T,'pool_fee')['uncovered']==4980
    assert simulate((all_hit,)*T,'pool_missed')['uncovered']==5280
    checks.append('persistent all-hit shortfall with overhead and missed contributions')
    # Independent closed form: individual buffer per producer sees 0..3 losses.
    # A first loss in cycle 1 or 2 strands 200 or 100; any remaining losses
    # also compete for the remaining opening balance and future contributions.
    # Enumerate only eight binary single-member histories as a separate oracle.
    single=F(0)
    for h in product((0,1),repeat=T):
        pr=F(1,4)**sum(h)*F(3,4)**(T-sum(h)); b=OPEN; u=0
        for hit in h:
            b+=ADD
            if hit:
                u+=max(LOSS-b,0); b=max(b-LOSS,0)
        single+=pr*u
    assert single*N==600
    assert summary(paths('independent','fresh'),'individual')['uncovered']==float(single*N)
    checks.append('single-member closed enumeration oracle for fresh independent case')
    return dict(mode='SYNTHETIC_ONLY',parameters=dict(members=N,cycles=T,loss=LOSS,opening_per_member=OPEN,contribution_per_cycle=ADD,pool_fee_per_cycle=60),checks=checks,rows=rows,timing=dict(early_uncovered=float(early['uncovered']),late_uncovered=float(late['uncovered'])),realBenefitStatus='NOT_ESTABLISHED')

if __name__=='__main__':print(json.dumps(run(),indent=2))
