# IP-014 — Results: plural value and accounting boundaries

2026-12-08. **SYNTHETIC_VALUE_ACCOUNTING_COUNTEREXAMPLES_VERIFIED / REAL_WELFARE_UNESTABLISHED**. Parent 5814615722c3d34a0a26b16eff349d10b92b1a5a. Protocol commit b4dee1d2adde44d6f1dc06d8c5ff180239a83d1a preceded computation; source discovery preceded protocol. No real data, transactions, fieldwork, endorsement or community welfare claim.

## Results
One fictional local production chain delivers 100 equivalent final service units per period in each fixture. All amounts nominal INR, integer. Wages local by construction; producer residual not net profit or evidence of owner residence. No taxes, capital depreciation/depletion, inventories, exports, nonmarket accounts, real deflator, actual service observations or full resource-cost audit.

| Fixture | Gross local sales | Nominal local GVA | Local wages | Residual | Final invoice | User cash | External funding | External intermediate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline |15000|6500|4000|2500|10000|10000|0|3500|
| pass_through |20000|6500|4000|2500|10000|10000|0|3500|
| price_only |17000|8500|4000|4500|12000|12000|0|3500|
| coordinated |14000|6200|4000|2200|9000|9000|0|2800|
| outsourced |9000|2500|1200|1300|9000|9000|0|6500|
| funded |15000|6500|4000|2500|10000|9000|1000|3500|

Pass-through adds 5000 recorded turnover (+33.33%) but zero margin and no modeled additional production or GVA. Higher price increases nominal GVA 2000 (+30.77%) without increasing service quantity; lower-cost coordinated case decreases user payment 1000 (-10%) and GVA 300 (-4.62%), with wages held fixed and producer residual lower 300. Monetary external intermediate expense falls 700, not necessarily the quantity or true cost of external resources. Separately stipulated fictional operational energy 100 -> 80 kWh, waste 5 -> 3 kg, unpaid work 10 -> 14 hours; no causal or ecological condition inference. Outsourcing reduces local wages, local GVA and user cash; external work/environmental consequences unknown. Funded variant reduces user cash 1000 solely via third-party transfer, not cheaper production. No transaction, real GDP or well-being estimate.

## Selected criteria comparison versus baseline
Direction: lower user payments/unpaid hours/energy/waste, higher usable units/local wages. Common fictional scope, permission and full equivalent service required. Point values or supplied intervals, no weights. Every result remains realBenefitStatus NOT_ESTABLISHED.

| Fixture | Result |
|---|---|
| baseline, pass_through | EQUAL_ON_RECORDED_METRICS |
| price_only | ROBUST_DOMINATED (selected indicators only) |
| coordinated | TRADE_OFF (lower costs/energy/waste; higher unpaid time) |
| outsourced | TRADE_OFF (lower user payments, lower local wages; energy/waste unknown) |
| funded | ROBUST_DOMINATES (selected indicators only; external financing burden excluded) |

These labels deliberately expose the limits of the chosen vector. Producer residual, external funder and worker effects, relationships, distribution and ecological conditions are unmeasured/unranked. No comprehensive Pareto improvement or decision recommendation. Unknown dimension blocks dominance, but known conflicting directions still establish a trade-off. Interval overlap/endpoint touching without another strict gain is indeterminate. No aggregation into a moral score, no projection of GDP or real prosperity.

## Reproduction and validation
In directory: `node test.cjs` (modern Node, no npm dependencies). 42/42 named tests passed on two identical JS-runtime executions. Exact committed test and engine fetched at 95e51ce76a25e45d9b18bb1964fc40024f10e7cb and replayed with mocked CommonJS host, matching all retained results and fixtures. Six additional independent boundary-formula checks on original retained transactions passed. verification.json retains IDs/checks. No standalone Node, independent reviewer or cryptographic hash recalculation; no production/standards/security qualification. All results deterministic; not 48 empirical observations. Named tests cover malformed resale, missing expenses, unsupported taxes/mode, duplicate/cyclic/invalid transactions, funding mismatch, negative residual, missing evidence/interval overlap, service quality, permission and comparison scope.

## Limitations and next gate
All examples, costs, quantities, wages and comparison criteria were selected by researcher before computation; not calibrated or representative. Simplified production boundary deliberately excludes real accounting complexity (including actual quantities of intermediate inputs, trade inventories, depreciation, taxes, price deflation and cross-boundary ownership), no verified accounting conformity. Consent/quality flags fictional, no real privacy or evidence authentication. Indicators chosen by author, not participant-defined; unpaid time alone cannot establish coercion, and local wages alone cannot establish welfare. No automated choice or new currency. This is separate offline analytical code, not integrated into live IP-012. See RELATIONAL-VALUE and EVIDENCE. The critical next gate remains IP-009 partner discovery and independent evaluation. For further research before field permission, prioritize a small decision-interface comparison protocol and independent replay/overlap audit rather than adding synthetic success claims. Actual claims require locally authorized evidence and participant-selected criteria. No real contact.
