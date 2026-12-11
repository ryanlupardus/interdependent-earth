# IP-018 — Release-blocking findings and boundaries

## Reproduced native defect: mutable counterfactual baseline

Severity for real use: blocking. No change to IP-006 historical code. Reproduction uses exact committed engine and fictional fixture, Node v22.16.0. This is an intended audit challenge, not real manipulation or a financial transaction.

From IP-006 directory:
```js
const e=require('./engine.cjs'),f=require('./fixture.cjs');
const {input,record}=f();
const original=e.reconcile(input,record);
input.requests[0].baseline.unitPaise+=1000;
const changed=e.reconcile(input,record);
const fake=f();
fake.record.supplierAcceptanceRef='unverified';
fake.record.outcomes[0].buyerApprovalRef='unverified';
const accepted=e.reconcile(fake.input,fake.record);
console.log(original.status,original.observedVsBaselinePaise);
console.log(changed.status,changed.observedVsBaselinePaise);
console.log(accepted.status);
```
Observed: original COMPARABLE_RECORDED_COSTS, 180000 paise; modified COMPARABLE_RECORDED_COSTS, 280000 paise; unverified nonempty references also COMPARABLE_RECORDED_COSTS. The historical implementation recomputes a proposal from the input supplied at reconciliation and matches cycle/quote/request identifiers, not an independently retained immutable approval. Increasing one baseline price by INR 10/kg on 100 kg adds INR 1000 to the comparison without changing recorded outcome. The quoted comparator itself is not observed prior spend or causal savings. This concretely demonstrates two limitations already disclosed in IP-006, not a novel vulnerability in deployed software. Only synthetic records are used; no real service exposed.

Required remediation for a future actual pilot adapter (not implemented): preserve exact scoped baseline, decision-time quote bytes/validity, terms, approval/authority, proposed quantities/allocation, revision and provenance in a version-bound host-controlled record; independently retrieve it at reconciliation, reject alterations/stale revisions and separate new approved proposals from prior comparisons. Hashes alone are not proof of permission or authenticity; require appropriate host authentication/attestation and independent verification, correction/dispute/withdrawal rules, real invoice/payment/delivery evidence, cross-cycle duplicate and amendment handling. Regression tests should reject unapproved modified terms and amounts, forged or missing receipts, duplicate/reused approvals and replay across scopes. Audit legitimate amendments without hiding original records. No real input mode until legal, ethics, privacy, security and field gate.

## Other readiness gaps from inherited records
| Area | Evidence and next action |
|---|---|
| IP-012 archive integration | Prior JS runtime exact replay with mocked host; native full archive SHA verification and CLI not executed this turn because source repo unavailable locally. Run pinned replay on authorized clone. Remains report-only bridge, not common live workflow. |
| IP-014 value accounts | Bounded synthetic accounting and chosen criteria; no professional standard compliance or real welfare. Native replay pending. |
| IP-015 study instrument | Native replay and linguistic/cognitive/ethics review pending; no human effect evidence. |
| IP-011 state data | Native arithmetic reproduced. Source remains a secondary transcription with official rounded-total corroboration only; no new primary data verification, no local cash/needs estimate. |
| IP-002–005/007/008/010/013/016 | Prior reported JS replay, no native run this turn. Compare full retained data rather than only summary numbers. |
| Usability and external review | Actual browser rendering, accessible local language, manual comparator, independent human review, host-specific need and exit/restore test remain outstanding. |
| IP and permissions | IP-017 common-path license check and unresolved Core rights stand; no code release, relicensing or import. Existing Perception Lab README defers human-subject studies. |
| Operational safeguards | No production security or permissions, no real data, no durable authenticated records, no verified institutional financing/authority. Native pass does not qualify deployment. |

No private or critical infrastructure data collected; no external parties affected. Existing partner, IP, legal and study approval gates remain. Do not fix by marking fictional evidence authentic or relabeling model results as real. Stop at synthetic demonstration until the specific blockers are independently resolved and a host selects a meaningful use case.
