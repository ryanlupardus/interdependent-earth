# IP-013 — Shared dependencies and affordable service resilience

2026-12-08. **SYNTHETIC_NETWORK_RESILIENCE_BOUNDARY_DEMONSTRATED / LOCAL_NETWORK_AND_FUNDING_UNQUALIFIED**. Parent IP-012 9280ba5b30aea6eb726ae4784db981f77d745636. Protocol committed at 66adcc3be00159446fbcc80203443e2ac14389b4 after bounded source discovery and before numerical execution. No actual data, infrastructure vulnerability map, procurement, contact, funding or intervention.

## Model and result

One fictional nonessential standardized consumable, 100 units demanded (10 lots). Five suppliers and five shared dependency capacities; readiness payments retain hypothetical ability to call on suppliers but do not purchase inventory. One normal period, ten named single shocks, three held-out states (compound shock, E unqualified alone and E unqualified with north-corridor shock). No probabilities or expected losses. Each shock is an alternative state of the same period, not sequential history.

| Policy | Selected suppliers | Normal cost INR | Premium vs cheapest | Worst physical lots across single shocks | Worst funded lots (INR 14000 cap) |
|---|---|---:|---:|---:|---:|
| Least cost | C |9200|0|0|0|
| Local only | A,B,E |11100|1900|0|0|
| Nominal diversification | A,C |9700|500|0|0|
| Stress aware | C,D,E |9900|700|10|9|

Local-only comparator costs 11100, slightly above the robust selection normal cap of 11000; reported for comparison, not treated as budget-feasible under that cap. Normal cost comparator chooses full procurement from C (10 lots). Nominal diversification constrains each supplier to <=6 lots in normal state; uses 4 from A, 6 from C, both relying on the same generic corridor. Its shock dispatch may reallocate across selected suppliers. Local-only chooses 8 from A, 1 from B, 1 from E; all depend on local power. Stress-aware buys all 10 from C in normal state, paying readiness to C,D,E; diversification is available alternatives under model, not necessarily simultaneous purchase. Contractual readiness, delivery, quality and capacity unverified; fee adequacy/supplier incentives unknown.

The stress-aware portfolio costs 700 more than the cheapest in ordinary conditions (7.61% premium). Under each named single failure, physical capacity can fulfill 10 lots; however, loss of corridor N or C requires INR 14200 for full service. With cap 14000, 9 lots cost INR 12750 (6 D + 3 E plus INR 900 readiness); one lot remains unserved. The full-service cost gap is 200, but discrete lots prevent buying the tenth lot at the remaining 1250. Minimum required emergency-period expenditure cap for full service in all 10 single shocks, across all portfolios with normal cost <=11000, is 14200 (C,D,E). Relative to ordinary portfolio expenditure 9900, this is 4300 additional contingent cash capacity, not an actual savings or reserve recommendation. If single-state cost estimates fail, modeled coverage fails. In held-out compound N + local power, or N + unqualified E, only 6 lots available irrespective of budget. Unknown evidence sensitivity disables a supplier in model; it is not an assertion of actual loss. Do not guarantee all-hazard continuity.

| Normal cost cap INR | Emergency cap 10000 | 12000 | 14000 | 16000 |
|---|---:|---:|---:|---:|
|9500|6|6|6|6|
|10000|7|8|9|10|
|11000|7|8|9|10|
|12000|7|8|9|10|

Entries: worst affordable lots out of ten in design single shocks after choosing a portfolio. 9500 cap yields C,D; remaining caps select C,D,E. Higher cash cannot supply missing physical capacity. These are finite deterministic scenario results, not estimated probabilities, population data, or local operating costs. Min-cost curves in four JSON chunks retain every feasible quantity and chosen allocation per portfolio and scenario.

## Verification
Run node benchmark.cjs > replay.json. 31 nonempty portfolios, 14 scenarios; 25,955 candidate allocation leaves examined per run before portfolio expansion, 10,402 feasible leaves (counts include different scenarios). 18,481 repeated assertions per run, not independent unit tests. Two identical completed executions, followed by exact committed-source replay from d9eebf262c762347c589f99c1be09ffe099d5641, retaining all summary and curve rows exactly. verification.json records blob IDs. No standalone Node or independent reviewer. Small two-supplier shared-capacity fixture illustrates that 5+5 nominal capacity can be capped at 5 by a shared upstream constraint; no claim of new math or independently benchmarked optimization superiority. Source and outputs read back.

## Interpretation and limitations
The distinction is between vendor identity, geography, upstream independence, contracted callable capacity, affordable supply, and actual access. No independence probability assigned. In real economies several local suppliers can depend on external inputs; several outside suppliers can share or avoid common bottlenecks. Localization is not equivalent to resilience, and repeated local turnover is not new value added. Retaining cash locally is not proof of productivity, aggregate welfare or fairness to outsiders. The stress model deliberately assumes fixed known delivered cost, exact lots, perfect fungibility, instantaneous dispatch, all readiness fees payable in disruption, no lead times, no inventories, no competing users, no substitution limits, no capital/working-capital dynamics, no bargaining/default or recovery, no environmental/labor impacts. All capacities, costs, budgets and named shock structures selected by researcher. No qualified real supplier or public infrastructure data. No external funds, order, backup arrangement or actual emergency response. No guarantee of availability or rights, even if budget covers the modeled cost.

## Decision
Add dependency-aware service and financing evidence to Human Access Engine design, but do not operationalize critical-infrastructure mapping or automate scarcity allocation. See NETWORK-FRAMEWORK.md. First partner-led discovery (IP-009) using ordinary noncritical procurement, voluntary provider input, actual capacity/quotes/lead times and existing tools. Public entitlements and emergency authority not replaced. If no partner or need, pause field development. Future analytical direction: separately quantify local value added and reciprocal economic relationships using a consented matched transaction boundary and realistic opportunity costs; do not count repeated monetary turnover as new wealth. Do not add another ungrounded performance benchmark just to extend phase count.
