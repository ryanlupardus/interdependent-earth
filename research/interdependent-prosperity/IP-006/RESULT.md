# IP-006 — Offline prototype result

2026-12-08. **SYNTHETIC_OFFLINE_PROTOTYPE_IMPLEMENTED / FIELD_AND_HOST_QUALIFICATION_PENDING**. Exact IP-005 parent 6facb91c561ca37eb89bb6324dcc16c8ab5d1019. Protocol frozen at 7a77d164457f97c35f3df25330bab68d5f4ddc17.

## Implementation

Bounded exhaustive subset search for one common-delivery group quote, with comparable firm individual alternatives, opt-in, scope/validity/terms/capacity/evidence checks, explicit full cost components, integer quantity-proportional common expenses and no projected negative buyer savings. Rank by buyer savings, not a welfare score. One advisory group; no automatic commercial action. Reconciliation recomputes proposal, checks approval/acceptance and invoice/delivery records, preserves negative realized differences and unpaid status. Source references are not verified evidence.

Optional standalone browser demonstration added after successful core checks; its interactive inputs are synthetic only. No external scripts or data requests. CLI and browser use same engine logic. The browser file embeds exact engine and fixture source with CommonJS exports replaced for browser use. This is a demonstrator, not deployed application.

## Hand calculation and observed synthetic results

| Buyer | kg | Ordinary quote all-in INR | Proposed INR | Proposed saving INR | Recorded modeled cost INR | Recorded difference INR |
|---|---:|---:|---:|---:|---:|---:|
| B1 |100|6100|5750|350|5810|290|
| B2 |200|12100|11480|620|11480|620|
| B3 |300|18100|17210|890|17210|890|
| Total |600|36300|34440|1860|34500|1800|

Projected difference 5.12397%; recorded synthetic difference 4.95868%, after INR 60 replacement expense. Shared expense INR 180 split 30/60/90. Additional individual handling INR 20 each. B3 invoice marked unpaid; no claim of cash settlement. No actual rice purchase, institutional participation or validated price estimate.

## Verification
40/40 named core tests passed on two deterministic JS tool-runtime executions. Exact committed source read back from GitHub and executed again; retained results reproduced exactly. 15 further checks in verification.json cover test wrapper, CLI mock host and UI mock DOM (initial state, price, capacity, opt-out, nonfirm quote, reset, invalid input). All passed. No standalone Node process or actual browser run; mock DOM does not establish rendering, browser compatibility, usability, accessibility or security. No field data or operational deployment. Reproduce commands in README. No unresolved observed test failures.

## Limits and design choices
Prototype uses deliberately simple integer kg and paise; exact match on user-supplied terms, one common hub and delivery day, one product, one group. No catalog ontology, unit conversions, logistics routing, stock reservation, concurrent quote acceptance, alternative supplier combination, scheduling, recurring demand or independent proof of evidence authenticity. Recomputes proposal from caller-supplied original cycle; a modified original could alter comparisons. Does not authenticate approvals, identify malicious inputs, prove actual capacity, independently validate quality/tax treatment, or deduplicate invoices across cycles. Identifiers unique only within scope. The synthetic-mode flag does not secure sensitive data. Evidence references and amounts are supplied, not audited. The example and cost terms selected for arithmetic demonstration, not locally calibrated. No proof of supplier benefit, actual nonloss after delivery, fair allocation, community welfare or reduced dissociation. No real-world comparison with spreadsheet/ERP. Simplicity is deliberate.

## Next gate: IP-007
Do not keep optimizing synthetic scenarios indefinitely. Seek a willing adult-operated Tibetan cooperative or institution to review the demonstrator and identify actual procurement workflow pain points; no outreach performed yet. Obtain permission and legal/ethics/data review before collecting business records. Use FIELD-PACK from IP-005 to acquire dated matched quotes/invoices, baseline staff time and delivery/quality costs. Compare the tool with current ordinary procurement and spreadsheet coordination. Measure workload, distribution of benefits, supplier payment and ability to decline; no implied endorsement or spiritual authority. Include neighboring Indian suppliers and existing distributors if relevant. If no partner or credible economic problem, pause operational software development. A separate stage may evaluate shared logistics, energy or other institution-requested use cases. No new monetary system until independent need and risk gates.
