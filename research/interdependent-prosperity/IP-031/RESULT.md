# IP-031 — Sequential service continuity and recovery

2026-12-10. SYNTHETIC_SEQUENTIAL_RECOVERY_NATIVE_TESTED / ACTUAL_SERVICE_RESILIENCE_UNQUALIFIED. Exact parent IP-030 c3545cd405241f8f3d365f383e86e4df7e065b30, draft PR #30 (confirmed mergeable at check; unmerged). Additive side-project research. No field contact, asset inventory, operational vulnerability mapping, actual procurement, deployment, financial commitments, prior-engine modifications, Core imports or governed Atlas/canon changes.

## Nonduplication and prior art

Reviewed IP-007, IP-013, IP-024, IP-025, IP-026 and IP-030 reports. IP-013 already evaluates same-period alternative supplier portfolios, shared upstream capacities, compound shocks and emergency affordability. Repeating that portfolio experiment would be redundant. New question: what happens over sequential service periods when backup deliveries have lead times, available inventory is consumed, commitments use finite cash and a later interruption arrives before restoration? IP-030 considered the timing of liquid reserves, not physical service stock. Here use an intentionally simple noncritical consumable and measure actual service within the invented model, unmet units at occurrence and ending stock separately.

Bounded prior-art discovery, accessed 2026-12-10:
- MIT Sloan, Supply chain resilience in a state of steady disruption, https://mitsloan.mit.edu/ideas-made-to-matter/supply-chain-resilience-a-state-steady-disruption . Separates survival inventory, quicker recovery and flexible responses.
- Identifying Risk Exposure in a Global Retail Supply Chain, MIT DSpace, https://hdl.handle.net/1721.1/139485 . Abstract describes time-to-survive, time-to-recover and exposure-time measurement.
- OECD, Supply Chain Resilience Review (2025), firm-level risk management, https://www.oecd.org/en/publications/oecd-supply-chain-resilience-review_94e3a8ea-en/full-report/risk-management-at-the-firm-level_3f3dbf79.html . Describes inventories and backup capacity as complementary to flexible responses and discusses trade-offs.
- OECD June 2 2025 announcement, https://www.oecd.org/en/about/news/press-releases/2025/06/elevated-risks-require-co-ordinated-efforts-to-strengthen-supply-chains-oecd-evidence-shows.html . Rejects simple localization as a universal resilience strategy.
Existing research addresses these concepts; no claim of mathematical novelty, validated method superiority or empirical local findings. Read public HTML and abstracts; no full PDF analysis or proprietary implementation copied.

## Model

Eight fictional days, four units of equivalent nonessential consumable needed daily, no backfill of missed daily service. Ordinary supplier delivers four on each available day at INR10/unit; backup orders are four units at INR15/unit plus INR20 fixed readiness fee. Opening stock purchased at INR10/unit. No demand uncertainty, storage charge, spoilage, minimum quality issue, supplier profit or inventory opportunity cost represented. All quantities and prices are stipulated, not market observations. Fixed known eight-day horizon, decision uses observed present and past missed deliveries only. When ordinary delivery fails, order one backup batch if it can arrive within horizon and prepaid commitments (opening stock + readiness + backup purchases) do not exceed policy-specific cap. No lookahead, cancellations, borrowing or refunds; ordinary purchases paid separately and not included in contingency cap. Backups arrive after one or two days, continue to arrive even if ordinary delivery resumes, potentially leaving stock. No replenishment beyond this simple reactive rule. No separate ordinary cash constraint, dynamic replenishment budget or policy optimization. A perfect shared-dependency stress assumes fallback is known inaccessible on every ordinary outage day, so no new fallback orders can be placed then. This means no scheduled backup arrivals are generated in this endpoint; the defensive lost-arrival branch in code is not independently exercised. No inference of actual dependence or unobserved disruptions.

Seven predetermined policies, five histories (normal, four consecutive missed days early, two pairs of missed days, four consecutive missed days late, repeated three-day interruptions with six missed days total) and two shared-dependency assumptions: 70 retained scenario-policy rows, with all 560 daily records. No assigned probabilities and no optimization or ranking based on real demand.

## Results

Independent fallback endpoint, four consecutive early missed days, total demand 32:
| Policy | Unmet units | End stock | Preparedness cash INR | All cash outlay INR |
|---|---:|---:|---:|---:|
| Ordinary |16|0|0|160|
| Stock 8 |8|0|80|240|
| Backup lead 2 |8|8|260|420|
| Stock 4 + backup lead 2 |4|8|300|460|
| Stock 8 + backup lead 2 |0|8|340|500|
| Stock 4 + backup lead 1 |0|4|300|460|
| Stock 8 + backup lead 2, cap 160 |4|0|160|320|

The two-day backup without stock misses the first two outage days; arriving supply after ordinary recovery leaves eight units unused at horizon. Eight units of stock bridge two days and backup covers subsequent interruptions. Faster lead time plus four units can also meet all demand, with different end stock and contingent cash use. Not a full economic cost comparison or a recommendation: outlays include assets still held, different amounts of service, and lack a common ending inventory valuation. The INR160 cap prevents enough backup orders and leaves four units unmet despite physically available fallback. Under the shared-dependency stress the stock8+lead2 policy receives zero backup and leaves eight units unmet; no inference that a specific actual supplier fails.

Temporal test, same four missed ordinary delivery days, same stock8+lead2 policy:
| History | Unmet | Ending stock | Preparedness cash INR |
|---|---:|---:|---:|
| Single early four days |0|8|340|
| Split two + two days |0|4|280|
| Late four days |0|0|220|

Even complete modeled service can coexist with a depleted buffer. The chosen horizon truncates later orders: late disruptions have fewer backup orders that can arrive before cutoff. These are within-horizon results; not evidence of eventual recovery or a later shock response. In repeated-six history stock8+lead2 meets all 32 units but ends with zero stock; faster lead1+stock4 under its separate lower cap leaves four units unmet. Stock8+lead2 with cap160 leaves twelve units unmet. Do not interpret the lead1 comparison as evidence that fast supply is inherently worse: caps and opening stock differ. Explicitly distinguish current service, restored opening buffer, outstanding commitments and next-period readiness.

## Native verification

Linux Python standard library, execute python recovery.py > results.json. Two native executions byte-identical via cmp; 13 named checks passed. Enumerate all 256 binary eight-day histories for each of seven policies to verify prefix consistency of observed-state decisions and outputs (1,792 policy-history evaluations) under independent fallback; compare stock-only closed-form stock and unmet formula on 256 histories. Conservation, nonnegative inventory, cash commitment cap and daily service limits asserted in simulate; 70 retained rows, not independent empirical observations. Source Git blob ed5b11456e6846cf7f0a56dff65d8a07005e6b76, SHA256 870becbf1029ec8e6a36320b3003db9660e832f95a75d5d4e77804f929566cfd; result Git blob 7c9969807574d38dea1dae0ea70bd0a5484bacbf, SHA256 0616fd9a9c10e0a3b9198e6d86d3eb08790a2e5dc80f922ea12ba49d20a45029. Reconstructed exact JSON in connector runtime and matched native blob. All checks authored by same assistant. No independent review or Windows execution, no historical engine integration.

## Decisions, limits and next gate

Chose all inputs, policy rules, dependency endpoints, budget and horizon without stakeholder guidance. No actual supplier relationships, lead-time distributions, accessibility, storage, transport, ecological or supplier effects, funding, service standards, safety, risk probabilities, legal or rights evidence. No real inventory holding or procurement. Fixed horizon materially affects end stock and orders; no modeled recovery beyond it. The perfect common failure is deliberately known to the policy, not a test of discovering hidden dependency identities. Actual unknown alternative availability should block an asserted resilience guarantee. No forecasting, proof of real benefit, policy optimization, or claim that named cases are representative. Existing IP-017/018/020/023/025 evidence, rights, custody, replay and release gates remain.

Next: rather than add arbitrary synthetic shocks, assess one host-selected noncritical service with its existing procurement/repair records if properly approved. Compare ordinary procedure and a minimal recovery worksheet. Verify actual lead times and baseline service, inventory and cash availability under approved custody. Preserve user autonomy, external relationships, confidentiality and existing entitlements. Use RECOVERY-REVIEW.md. If no eligible host/evidence, switch toward consolidation and replay of existing research rather than more speculative simulation. No actual risk register or operational vulnerability data collected.
