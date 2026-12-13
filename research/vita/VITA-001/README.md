# VITA-001 — Protected revolving investment sequencing
2026-12-13 | SYNTHETIC_EXPLORATORY | No token, field pilot, partner, or real financial activity.

## Purpose and scope
Continue the VITA conversation: human dignity is unconditional; AI and cooperative infrastructure should reduce necessary expenditure and labor, not commodify consciousness or relationships. Fixed-supply monetary instruments remain unvalidated candidates. Test the investment architecture before monetary issuance.

Related repository foundations: [IP index](../../interdependent-prosperity/INDEX.md), specifically IP-003 voluntary gain sharing, IP-007 shared resources, IP-008 lifecycle, IP-010 automation dividend, IP-012 access, IP-026 productive expansion and IP-030 economic security. Follow [research canon](../../../RESEARCH_CANON.md). No claim of novel optimization mathematics. Revolving finance, shared savings, capital-constrained scheduling and universal basic services are established; systematic external novelty review remains incomplete. Useful discovery references: [EPA energy efficiency financing](https://www.epa.gov/statelocalenergy/energy-efficiency-financing), [Universal Basic Services, UCL](https://www.ucl.ac.uk/bartlett/public-purpose/research/universal-basic-services). These are leads, not an exhaustive qualified bibliography.

## Model and replay
Run `node benchmark.js` with Node.js; no dependencies. The same JavaScript experiment was executed twice in a JS tool runtime with identical serialized results; Node CLI and full repository CI not executed. `results.json` retains all selected annual ledgers. Six projects, three fictional households, six annual periods; one project can start each year, including wait. Costs occur before same-year savings; savings and hours persist to horizon; no depreciation, opportunity cost, time discounting, financing fees, replacement, maintenance beyond assumed net savings, or ecological resource quantities. Cash unit is illustrative dollars; hours are net discretionary-hour changes, not priced or counted as cash. Positive annual savings multiplied by 100% or 60% and rounded down, negative savings unchanged; hours unchanged in stress case. Perfect foresight of each scenario; not a robust policy or forecast. All assumptions chosen by assistant for illustration.

All revolving repayments are pooled across outstanding principal (not project-specific), at most 40% of positive annual aggregate project savings per household, allocated proportionally with deterministic integer rounding and no charge on negative savings. No interest, default loss, or personal recourse modeled. Fund stops collecting if outstanding principal zero. Voluntary opt-in and enforceability are assumptions, not tested. Protection evaluates each household's combined annual net cash and net hours against no-project baseline, not each individual project, daily workload, subgroup, or essential access. Grants use the same protection with zero repayment. Grant outstanding field is unrecovered deployed capital for bookkeeping, not a debt.

Enumerate all feasible start sequences; lexicographic objective: maximize cumulative retained household cash, then total hours, then terminal liquid fund, then minimum cumulative household cash. Fixed search order resolves ties. This is one normative objective, not an estimate of preferences. 10773 feasible terminal schedules evaluated across 18 optimization runs, 234 protected branch rejections (counts overlap across scenarios and methods). Assertions check cash/principal conservation, contribution caps, household accounting, selected schedule replay and protection, and relaxation bound. No independent replication.

## Results
| Initial fund | Savings factor | Strategy | Retained cash | Hours | End fund | Unrecovered capital | Negative cash household-years | Negative time household-years |
|---:|---:|---|---:|---:|---:|---:|---:|---:|
| 800 | 100% | pooled | 3700 | 280 | 800 | 0 | 2 | 4 |
| 800 | 100% | protected | 2900 | 450 | 800 | 0 | 0 | 0 |
| 800 | 100% | grant | 2700 | 540 | 100 | 700 | 0 | 0 |
| 800 | 60% | pooled | 1416 | 110 | 344 | 456 | 3 | 5 |
| 800 | 60% | protected | 1260 | 680 | 440 | 360 | 0 | 0 |
| 800 | 60% | grant | 1620 | 540 | 100 | 700 | 0 | 0 |
| 1000 | 100% | pooled | 5600 | 90 | 1000 | 0 | 0 | 4 |
| 1000 | 100% | protected | 4900 | 460 | 1000 | 0 | 0 | 0 |
| 1000 | 100% | grant | 4500 | 0 | 0 | 1000 | 0 | 0 |
| 1000 | 60% | pooled | 2088 | 290 | 492 | 508 | 0 | 0 |
| 1000 | 60% | protected | 2088 | 290 | 492 | 508 | 0 | 0 |
| 1000 | 60% | grant | 2700 | 0 | 0 | 1000 | 0 | 0 |
| 1200 | 100% | pooled | 6100 | 440 | 1200 | 0 | 0 | 1 |
| 1200 | 100% | protected | 6050 | 560 | 1200 | 0 | 0 | 0 |
| 1200 | 100% | grant | 4700 | 890 | 0 | 1200 | 0 | 0 |
| 1200 | 60% | pooled | 2568 | 300 | 412 | 788 | 0 | 1 |
| 1200 | 60% | protected | 2358 | 370 | 572 | 628 | 0 | 0 |
| 1200 | 60% | grant | 2820 | 890 | 0 | 1200 | 0 | 0 |

At 1000/100%, protected yields 4900 retained cash and 460 hours versus pooled 5600 and 90 hours; both finish with 1000 liquid cash. Protection removes four negative-time household-years. At 1000/60%, grant gives 2700 cash versus protected 2088, but grant ends with zero fund cash and no hours versus 492 and 290. At 1200/100%, grant gives 890 hours versus protected 560, but less cash and no liquid fund. No strategy dominates across objectives. Negative outcomes intentionally embedded in fixture; the protection result is enforced by construction, not empirical evidence. The model shows timing can matter; it does not show that revolving finance always outperforms grants, nor that savings can be realized in actual communities.

## Research gate
Before expanding: compare to standard multi-period capital budgeting and constrained optimization; obtain consented cost, baseline service quality, reliability, burden and maintenance evidence; independently assess legal and ethical implications. Include per-project consent, exit, loss-sharing and lifecycle reserves. Compare same information, funding and risk assumptions; report cash, time, ecological constraints and access separately. Test robust nonanticipating policies versus perfect foresight, opportunity costs and correlated shocks. Reject novel currency layer unless it adds demonstrable value beyond ordinary money and clearing. No monetary claim on human time, no score of consciousness, no essential access contingent on participation. 
