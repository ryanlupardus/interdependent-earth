# IP-002 — Result: synthetic procurement surplus accounting

Date: 2026-12-08. Status: **SYNTHETIC_ACCOUNTING_DEMONSTRATED / FIELD_UTILITY_UNTESTED**.

Protocol committed first at b8425cb3cf3de0e91a6aefe9bd5398007fb393ff. No actual participants, commerce, monetary operations, partner contact or field data. IP-001 remains a draft; this branch is based on its exact head b096b5fc90163865bc64be3c254ddc302ee1019c.

## Reproducibility

Run `node benchmark.cjs > replay.json` from this directory. Execution in the available JS tool environment completed twice with identical serialized results. A standalone Node replay has not been executed. Seed 12082026, 320 generated cases (80 per regime), 4 policies, 1,024 assignments per policy/case, plus three adversarial fixtures. 880,275 runtime assertions per run, including repeated identities on feasible candidates; not that many independent unit tests. All passed. Four results-N.json files retain complete inputs and policy choices. summary.json contains aggregates and fixtures. No thresholds were tuned after seeing outcomes. Generator parameters are chosen illustrative assumptions and are not random samples of real economies.

## Results (integer rupees in each case, mean across all 80 cases including no switch)

| Regime | Individual buyer / surplus | Single pool buyer / surplus | Multi pool buyer / surplus | Relational buyer / surplus |
|---|---:|---:|---:|---:|
| Efficient | 965.69 / 1426.36 | 963.83 / 1214.78 | 1326.08 / 1716.34 | 1145.35 / 1913.23 |
| Transfer risk | 713.44 / -1007.06 | 707.69 / -508.64 | 960.54 / -920.49 | 32.24 / 3.73 |
| Expensive coordination | 94.40 / 153.51 | 210.73 / 222.21 | 317.74 / 382.33 | 235.94 / 469.81 |
| Incomplete evidence | 1048.65 / 1283.48 | 1002.59 / 1082.69 | 1394.56 / 1579.58 | 844.85 / 1200.41 |

| Regime | Multi / relational active | Multi / relational negative surplus | Multi / relational missing evidence | Difference in mean modeled surplus | Mean buyer saving foregone |
|---|---:|---:|---:|---:|---:|
| Efficient | 80 / 80 | 0 / 0 | 8 / 0 | +196.89 | 180.73 |
| Transfer risk | 80 / 4 | 79 / 0 | 3 / 0 | +924.21 | 928.30 |
| Expensive coordination | 49 / 42 | 5 / 0 | 2 / 0 | +87.49 | 81.80 |
| Incomplete evidence | 80 / 79 | 0 / 0 | 80 / 0 | -379.16 | 549.71 |

In the efficient and expensive regimes the relational choice had lower realized surplus in 3 and 2 instances respectively because evidence constraints can exclude good options. In incomplete evidence, this occurred in 63/80 cases. The missing-evidence indicator is an artificial binary flag on a candidate relationship, not a realistic assessment of uncertainty or causal verification. Average relative differences of +11.47%, +22.88%, -24.00% describe only these settings. Do not report a probability of harmful transactions in the real world.

## Adversarial examples

Fixture 1: incumbent receipt 1000, incumbent margin 400, new receipt 800, new cost 610, network cost 20. Buyer +180, new supplier +190, incumbent -400; aggregate -30, also avoided incumbent real resource cost 600 minus new cost 610 minus overhead 20. Price policy accepts; relational policy retains fallback.

Fixture 2: incumbent margin 100; aggregate +270 but missing evidence. Relational abstains. Fixture 3: same economics with complete evidence; relational accepts. These are intended behavior tests, not observations.

## Interpretation and limitations

This establishes that a small exact optimizer can preserve accounting identities, expose conflicts between buyer objectives and modeled total surplus, and refrain from recommending switches on the supplied criteria. It does not establish welfare improvement, ethical superiority, causal effects of money, or novelty. Under complete data, surplus maximization cannot lose to price maximization on the same surplus objective and feasible set when fallback is allowed. This is an expected mathematical consequence, not empirical discovery.

Incumbent loss is assumed to persist and incumbent resource cost is assumed avoidable. Real suppliers may find other customers; costs may be sunk, incomes may be distributed among workers and owners, and ecological or human impacts may be excluded. Margin is not worker welfare. Modeled voluntary participation is an oracle rule, not an observed human decision. No actual compensation, protected rights or Pareto guarantees for all parties. Even in efficient regime, relational mean incumbent loss is 1357.78 versus 1340.36 for price pooling; aggregate surplus maximization does not itself protect incumbents. Positive aggregate gain can coexist with concentrated harm. Equal overhead allocation can be unfair or inefficient. No incentive compatibility, demand elasticity, strategic price response, default risk, uncertainty intervals or scaling tests. Assumed complete delivered equivalence is unvalidated. No currency introduced.

A useful practical tension: buyers need enough personal gains to willingly adopt coordination. Here aggregate optimization reduces buyers' average gains in every regime. In the efficient regime, aggregate gain improvement of 196.89 accompanies 180.73 less buyer savings, with benefits distributed elsewhere. A commercially adopted tool should present options and negotiated trade-offs rather than impose a social objective.

## Next gate: IP-003

- Treat modeled resource costs and displaced supplier effects as uncertain intervals with evidence status and bounded sensitivity; compare conservative lower-bound surplus, value-of-information priorities and price-only baselines.
- Include fair-share feasibility and voluntary participation, supplier replacement opportunities, time/coordination costs, and privacy-preserving margin disclosure. Do not assume people will reveal their costs.
- Compare Pareto frontiers of buyer savings, total modeled surplus, producer income, local employment effects and measured physical burdens; no single welfare or morality score.
- Validate against existing REA/Valueflows vocabulary rather than create a competing standard.
- Obtain a local partner's permission to collect minimally scoped real invoices and costs; use a small observational baseline before intervention. No field claim until that gate is passed.

Prior-art links in the protocol are a bounded discovery register, not systematically full-text-verified. Verify bibliography and effect estimates before public or academic use. Source review does not establish Dharamshala-specific savings. No production platform or operational financial recommendation has been qualified.
