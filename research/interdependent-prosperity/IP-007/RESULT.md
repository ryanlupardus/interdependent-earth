# IP-007 — Shared capacity scheduling results

2026-12-08. **SYNTHETIC_SHARED_RESOURCE_ADVISORY_DEMONSTRATED / PARTNER_NEED_AND_FIELD_UTILITY_UNTESTED**.
Parent IP-006 7adad1cebdee9622a6b886666fcee0353d1a420f. Protocol commit 30a2c94488bdba1dc7a4eaf822c4de72096babe7 preceded execution. No field records, actual reservations, transactions or contact.

## Main experiment

160 synthetic days, 40 per regime; 6 requests from 4 organizations, 2 assets, 8 slots, operator and turnaround constraints. All methods share the same eligibility checks. No new resource purchase; existing comparable fallback quotes assumed. Prices, fees, time, evidence, availability and overhead are simulated. Exact enumerations establish the chosen objective within the bounded model, not efficiency at scale or true welfare.

| Regime | FCFS buyer gain INR/day | Savings-first | Access-first | Savings-first gain after unfunded overhead | Savings-first / access-first distinct org-days |
|---|---:|---:|---:|---:|---:|
| Dispersed |1140.875|1417.700|1339.200|1317.700|105 / 116|
| Peak |452.625|687.850|685.525|587.850|52 / 53|
| High burden |568.350|659.225|610.525|171.725|83 / 94|
| Incomplete evidence |797.650|967.150|925.175|867.150|90 / 98|

| Metric across 160 days | FCFS | Savings-first | Access-first |
|---|---:|---:|---:|
| Buyer gains INR |118380|149277|142417|
| Gains minus unfunded modeled daily overhead INR |86880|117777|110917|
| Bookings |351|387|400|
| Distinct org-days |289|330|361|
| Positive overhead coverage days |139|146|143|
| Negative overhead coverage days |20|13|16|
| No booking days |1|1|1|

Savings-first increases modeled buyer gains 26.10% over simple FCFS; beating FCFS on its own optimization objective is expected by construction. Access-first increases distinct org-days 9.39% over savings-first with 4.60% lower gain. Aggregate distinct org-days count organizations per day, not 361 unique entities. No individual access guarantee or welfare score.

In peak demand, FCFS grants 36/42 bookings to early-arriving O1 and zero to O4; savings-first 15/52 O1, 9/52 O4; access-first 14/53 O1, 10/53 O4. Arrival-order and requests are deliberately constructed, not evidence of discrimination in any actual cooperative. Exact access-first is not inherently fair: it does not consider actual need, urgency, repeated deprivation, worker burden or meaningful participation. In 29/40 peak cases savings-first beats FCFS on buyer gain. In high burden, even exact savings-first has 12/40 negative coverage days, one no-booking day, 27 positive; access-first 15/40 negative. Positive total buyer gain minus overhead is a coverage diagnostic, not operator profit or self-financing revenue; fixed costs assumed avoidable on no-booking days, and there is no fee collection to fund that overhead.

## Adversarial fixtures

- Conflict: early long booking earns INR 100; two later compatible bookings earn INR 320. Greedy accepts first; exact policies discover later pair.
- Access trade-off: two bookings for one org earn INR 550; alternative serves two orgs for INR 350. Show both, don't force a choice.
- Shared operator: two assets with overlapping bookings cannot be used concurrently by same operator.
- Turnaround: touching service-only intervals still conflict when additional turnaround included.
- Eligibility and no-booking: opt-out, missing baseline evidence, missing option evidence, owner fee below minimum, nonpositive gain, blocked resource rejected.
- Stable tie uses option ID.

## Reproduction

Run node benchmark.cjs > replay.json. JS tool-runtime generated two identical complete executions with 14,366 runtime assertions each. Then fetched exact committed source and all four result chunks at 270ccdaa4468c91f21ab1683c4ad2b602a2d2851, reran the source (two more executions) and matched retained rows, summaries, fixtures and check count exactly. No standalone Node process or independent reviewer. Counts are repeated assertions, not 14,366 separate unit tests. Eight nominal slots with latest-start formula deliberately leaves last slot unused by service/turnaround. Occupancy reporting includes turnaround; unoccupied slots include blocked ones, not true available idle capacity. No real data qualification.

## Limits and decisions

Selected simple synthetic cost distributions, arrival order, availability, evidence probabilities, fallback and fee thresholds, overhead and lexicographic objectives without empirical calibration or partner input. Quoted owner minimum is an assumed accepted floor, not audited full costs, and alternative use value/capital cost are unknown. Cannot assess owner profit, full social surplus, ecological benefit, ownership avoidance, causal savings or genuine human association. No real quote or acceptance, no dynamic changes, no model of operator travel beyond turnaround, no uncertain duration, booking cancellation/default, fraud, long-term capacity maintenance, asset purchase, authentication or deployed scheduler. No comparison to mature booking tools or actual spreadsheet process. Prior-art review bounded. Reuse existing reservation software if adequate; this is an advisory benchmark, not a booking app.

## Next gate (IP-008)

Use FIELD-PACK.md and IP-006 demo in a voluntary partner review only after authorized engagement. No external contact performed. Establish actual need and baseline utilization/costs, compare against current calendar and off-the-shelf software, and only then build an adapter or local-first advisory layer. Stop accumulating speculative synthetic estimates. A future distinct research direction may examine lifecycle cost/ownership and access for one asset after obtaining observed utilization, maintenance and funding evidence; no asset acquisition or investment decision. No claim of endorsement by any institution or leader.
