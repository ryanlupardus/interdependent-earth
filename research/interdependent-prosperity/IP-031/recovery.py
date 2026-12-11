"""IP-031: synthetic sequential service recovery; no operational data."""
import itertools
import json

DAYS, NEED, NORMAL, BACKUP, FEE = 8, 4, 10, 15, 20
# 1 means ordinary delivery absent. All quantities are fictional lots.
SCENARIOS = {
    'normal': '00000000',
    'single_four': '01111000',
    'split_four': '01100110',
    'late_four': '00001111',
    'repeated_six': '11101110',
}
POLICIES = {
    'ordinary': (0, None, 0),
    'stock_8': (8, None, 80),
    'backup_2d': (0, 2, 260),
    'stock_4_backup_2d': (4, 2, 300),
    'stock_8_backup_2d': (8, 2, 340),
    'stock_4_backup_1d': (4, 1, 300),
    'stock_8_backup_2d_cash_160': (8, 2, 160),
}


def simulate(outages, stock, lead, cap, shared=False):
    assert len(outages)==DAYS and set(outages)<=set('01')
    assert stock>=0 and (lead is None or lead in (1,2))
    committed=stock*NORMAL+(FEE if lead else 0)
    assert committed<=cap
    inventory=stock; pipeline={}; rows=[]
    regular_total=backup_total=served_total=orders=0
    for day,down in enumerate(outages):
        regular=NEED if down=='0' else 0
        # A shared disruption disables new fallback orders and scheduled
        # arrival. Lost arrivals are charged, no refund or retry assumed.
        due=pipeline.pop(day,0)
        backup=0 if shared and down=='1' else due
        inventory+=regular+backup
        served=min(NEED,inventory); inventory-=served
        order=0
        # No future outage knowledge. Fixed horizon is known. No order
        # cancellations. Order only after observing today's missed delivery.
        if down=='1' and lead and day+lead<DAYS and not shared:
            if committed+NEED*BACKUP<=cap:
                order=NEED; pipeline[day+lead]=order
                committed+=order*BACKUP; orders+=order
        regular_total+=regular;backup_total+=backup;served_total+=served
        assert stock+regular_total+backup_total==served_total+inventory
        assert 0<=served<=NEED and inventory>=0 and committed<=cap
        assert committed==stock*NORMAL+(FEE if lead else 0)+orders*BACKUP
        rows.append(dict(day=day+1,ordinary=regular,backup=backup,order=order,
                         served=served,unmet=NEED-served,inventory=inventory,
                         committed=committed))
    assert not pipeline
    return dict(unmet=DAYS*NEED-served_total,served=served_total,
                shortage_days=sum(r['unmet']>0 for r in rows),
                ending_stock=inventory,ordered=orders,received_backup=backup_total,
                preparedness_cash=committed,total_cash=committed+regular_total*NORMAL,
                restored_buffer=inventory>=stock,days=rows)


def run():
    rows=[];checks=[]
    for name,outages in SCENARIOS.items():
        for policy,args in POLICIES.items():
            for shared in (False,True):
                rows.append(dict(scenario=name,policy=policy,shared=shared,
                                 **simulate(outages,*args,shared)))
    def check(name,cond):
        assert cond,name;checks.append(name)
    def get(s,p,shared=False):
        return next(r for r in rows if (r['scenario'],r['policy'],r['shared'])==(s,p,shared))
    check('normal demand covered',all(get('normal',p)['unmet']==0 for p in POLICIES))
    check('ordinary identical four-day total',all(get(s,'ordinary')['unmet']==16 for s in ('single_four','split_four','late_four')))
    check('stock alone eight of sixteen covered',get('single_four','stock_8')['unmet']==8)
    check('two-day backup misses first two days',get('single_four','backup_2d')['unmet']==8)
    check('eight-stock plus two-day backup bridges single outage',get('single_four','stock_8_backup_2d')['unmet']==0)
    check('four-stock plus one-day backup bridges single outage',get('single_four','stock_4_backup_1d')['unmet']==0)
    check('shared fallback does not add delivery',all(r['received_backup']==0 for r in rows if r['shared']))
    check('cash cap binds despite physical backup',get('single_four','stock_8_backup_2d_cash_160')['unmet']==4)
    check('stock and backup differ in recovery',get('single_four','stock_8')['ending_stock']==0 and get('single_four','stock_8_backup_2d')['ending_stock']==8)
    check('same loss days different timing and ending stock',get('single_four','stock_8_backup_2d')['ending_stock']!=get('late_four','stock_8_backup_2d')['ending_stock'])
    # Exhaustive prefix check: two histories sharing a prefix must have
    # identical decisions and state on that prefix (no future information).
    histories=[''.join(p) for p in itertools.product('01',repeat=DAYS)]
    for args in POLICIES.values():
        seen={}
        for h in histories:
            r=simulate(h,*args)
            for i,day in enumerate(r['days'],1):
                k=h[:i]
                if k in seen: assert day==seen[k]
                else: seen[k]=day
    check('all 256 histories per policy obey prefix nonanticipation',True)
    for h in histories:
        check_stock=simulate(h,*POLICIES['stock_8'])
        assert check_stock['unmet']==max(0,4*h.count('1')-8)
        assert check_stock['ending_stock']==max(0,8-4*h.count('1'))
    check('stock-only formula matches all 256 histories',True)
    check('total served plus unmet equals demand',all(r['served']+r['unmet']==DAYS*NEED for r in rows))
    return dict(mode='SYNTHETIC_ONLY',parameters=dict(days=DAYS,demand_per_day=NEED,normal_cost=NORMAL,backup_cost=BACKUP,readiness_fee=FEE),scenarios=SCENARIOS,policies=POLICIES,checks=checks,rows=rows,realBenefitStatus='NOT_ESTABLISHED')


if __name__=='__main__':print(json.dumps(run(),indent=2))
