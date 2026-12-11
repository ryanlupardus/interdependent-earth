# IP-004 — Observable-price contracts: retrospective index stress and synthetic outcomes

2026-12-08. **CONDITIONAL_CONTRACT_FEASIBILITY_DEMONSTRATED / LOCAL_EFFECTIVENESS_UNTESTED**. Protocol committed at ceeb02844e2e842c793e8b22a46c9cc2a928344b before execution. Exact IP-003 parent 35e2f368bbfc9fbfe03127d97a6bc74a47648f30. No live procurement, community consultation, private costs or actual agreement.

## Reproduction and provenance

The input is 37 transcribed monthly national Primary Food articles WPI values, April 2023-April 2026, base 2011-12=100, RBI Table 162 dated July 31 2026. The indexed result was retrieved, but direct access to the table failed; no publisher file, source checksum or vintage reconciliation. This is historical index variation, not a local market series or validated point-in-time backtest. All paths, margins, quotes, behavior and fees are simulated. The same index path is reused across all paths and scenarios; these are not independent historical observations.

Run node benchmark.cjs > replay.json with index.json adjacent. Two completed executions in JS tool runtime produced identical serialization; 510,346 repeated runtime assertions each. The first attempt halted at a lag equality assertion because floating-point multiplication/division evaluation order differed at a rounding boundary; the check was corrected to use parenthesized ratio-first rounding consistent with the declared implementation, before any outcomes were emitted. No parameters changed. No separate standalone Node replay. 320 synthetic paths, 36 monthly decisions each, five policies, two cost scenarios = 115,200 decisions per execution. Index cap and lag assertions check formula consistency, not independent source validation.

Eight paths-k-part.json files contain 40 complete paths each. Regime order good_proxy, poor_proxy, thin_spread, opportunistic. input arrays for t=0..36 have columns [hiddenCostPaise, fallbackQuotePaise, freshQuotePaise, basis, incumbentNoise, markupShock]. primary/stress policy obs for t=1..36: [initialProposedPricePaise, initialDecisionReason, acceptedReceiptPaiseOrNull, acceptedFeePaise, acceptedFlag, reofferFlag, totalSpentPaise, savingsPaise, alternativeMarginPaise, switchingCostPaise]; these are per unit; accepted fee is zero on fallback, and quantities are 100. Aggregates use total paise, except percentages and paired difference in INR.

## Primary results

Buyer savings % of fallback-only expense, pooled within regime:
| Regime | Monthly | Fixed | Indexed | Capped | Capped + reoffer |
|---|---:|---:|---:|---:|---:|
| good proxy |7.585|8.700|7.762|8.470|8.795|
| poor proxy |7.917|5.917|5.543|5.753|7.496|
| thin spread |1.170|2.863|1.243|1.738|1.955|
| quotation shocks |3.590|6.348|3.873|4.528|4.895|

Alternative supplier accepted orders / 2880 (80 paths * 36 months):
| Regime | Monthly | Fixed | Indexed | Capped | Capped + reoffer |
|---|---:|---:|---:|---:|---:|
| good proxy |2857|2430|2741|2759|2873|
| poor proxy |2473|1752|1899|1892|2560|
| thin spread |1545|2098|1666|1908|2157|
| quotation shocks |2263|2546|2195|2365|2638|

Capped + reoffer has 114, 668, 249 and 273 successful reoffers respectively. Negative saving months: 7, 320, 723, 242, reflecting additional fallback switching cost. Monthly baseline has zero negative months by construction. Fixed policy earns higher modeled buyer savings than capped + reoffer in thin and quotation shock regimes, but lower alternative-supplier fulfillment in all four. Fallback is assumed to deliver all missing orders; acceptance is not a real-world delivery rate. Every accepted alternative meets assumed supplier floor by construction.

Capped + reoffer vs monthly mean paired buyer savings difference per 36-month path: INR +4818.55, -1669.375, +2874.525, +5114.55 respectively. Number of better/worse paths out of 80: 79/1, 29/51, 72/8, 72/8. This is not an empirical adoption probability.

Supplier total contribution margin across all paths (INR), monthly vs capped+reoffer: good 2,869,948 vs 2,776,254; poor 2,502,619 vs 2,866,769; thin 1,524,807 vs 1,961,027; quotation shocks 3,122,013 vs 3,491,994. In good proxy, buyer gains increase INR 385,484 aggregate while alternative supplier margin decreases INR 93,694. A higher buyer saving or acceptance rate is not proof of mutual gains. Incumbent margin, opportunity costs and externalities are unknown; do not sum these into total social welfare. Margin is not profit or worker welfare.

## Stress

A +300 paise/unit supplier cost shift with unchanged fallback quote and recomputed standing and fresh offers:
| Regime | Monthly savings % | Fixed % | Indexed % | Capped % | Capped + reoffer % |
|---|---:|---:|---:|---:|---:|
| good |4.962|6.417|5.104|5.829|6.087|
| poor |5.724|4.277|3.765|3.981|5.439|
| thin |0.193|0.817|-0.312|-0.057|0.023|
| quotation shocks |1.766|3.951|1.801|2.300|2.670|

In thin-spread stress, monthly quotes outperform capped+reoffer, while fixed has better modeled savings. Index-only and capped-only turn negative after switching costs. No sudden within-contract cost shock, default or shortage was simulated: stress applies uniformly from initialization. This is not a test of genuine contract enforceability.

## Findings and constraints

- Neither indexation nor fixed pricing dominates ordinary quotations across environments. Reoffering reduces dependence on a particular index and can improve alternative acceptance, but not necessarily buyer savings or both parties' gains.
- Standing arrangements are assumed cheaper to administer (50 vs 150 paise/unit) and more costly to abandon (100 vs 0). The fee gap can drive a material portion of savings. No equal-fee sensitivity or calibration, no model selection based on these results. Actual coordination costs are a necessary field measurement.
- The supplier behavior is a simulated cost-plus quote and floor response. Quotation shocks are exogenous markup noise, not a strategic game or actual misconduct. There is no guarantee of truthful bids, ongoing consent, collusion resistance, supplier capacity investment, enforcement or dynamic learning. All proposals are voluntary spot acceptance each month, not legally binding long-term contracts.
- Buyer accepts only all-in prices no higher than fallback at the proposal stage, but failed standing arrangements incur switching cost, so realized buyer gains can be negative. No claim of individual nonloss across all cycles.
- Broad national WPI is not a substitute for local product/grade/delivery quotes. Price series should be qualified for geography, units, market stage, timestamp, release lag, revisions, missingness and actual basis error before any index-linked mechanism. Missing costs must remain unknown.
- Neither price comparison nor supplier acceptance reveals true economic welfare. Use consented independent verification only for specifically defined claims, and protect commercially sensitive data.

## Next gate: IP-005 — Field evidence and minimum viable workflow

Stop treating improvements on synthetic distributions as evidence of platform value. First qualify Dharamshala price-monitoring records and AGMARKNET for a single commodity and relevant markets; obtain source files, source timestamps, units and coverage; compare only matched product/grade, season, delivery and taxes. Test how well national and local benchmarks track actual firm delivered quotations. No broad food WPI as automatic contract index. If local source access fails, record failure and use consenting partner's dated invoices and supplier quotes rather than substitute distant markets.

Seek a Tibetan-led cooperative partner before collecting business data. Start with a quote/request register, voluntary offer acceptance, delivery and invoice reconciliation, a fallback procurement process and cost/time tracking. Compare ordinary quotes vs coordination with identical cost accounting; measure buyer savings, realized delivery quality, supplier payment reliability, paid and unpaid time and adverse effects. Preserve exit, appeals and existing payment rails; no custody, credit or new currency. Only consider index contracts or shared assets when partner evidence supports them. No outreach or permission to use participant data yet.

Implementation source and selected literature links retained in protocol; not a systematic review. No claim of mathematical novelty, verified local savings or actual social association.
