# IP-020 — Host-controlled custody and signed evidence

2026-12-10. SYNTHETIC_TRANSACTIONAL_CUSTODY_TESTED / REAL_USE_BLOCKED. Parent IP-019 695e0ef0e348a486e684858fbd742bde4cad1a1c, draft PR #19. New separate prototype; no historical code edits, Core import, release, field study, real records or payments.

## Purpose and mechanism

A locally controlled SQLite journal serializes writes with BEGIN IMMEDIATE, WAL and synchronous=FULL. The complete bounded journal is replayed with IP-019 verification on each append and inspection; economic results are derived rather than stored as mutable totals. An out-of-database host trust configuration pins community identity, pre-enrolled decision scopes, three decision-role public keys and nine claim-kind source keys. The genesis digest commits to that configuration. Each journal row links to the previous digest. Append requires the caller's independently retained latest witness (count and digest) and commits only after full replay and attestation checks. Inspect and export also require exact witness match. This is a compare-and-swap protocol, not distributed consensus. No private key storage is implemented.

Observation attestations bind exact signed observation digest, host, decision, issuer, claim kind, reference and claim content digest. Procurement covers supplier acceptance, buyer approval, invoice, delivery and paid payment references. Access covers recorded actual delivery, cash, funding, labor and consent references; missing or disputed evidence remains unknown under IP-012. Baseline authenticity is NOT qualified. Duplicate detection uses issuer + kind + reference without scope, amount or revision. Within this host a reference is retained by its original decision even on dispute or revocation; same-decision corrected observations require fresh attestations. The policy prevents duplicate domain/scope/window enrollment. The rule intentionally rejects some legitimate shared invoices until allocation and partial-claim semantics are designed; no silent reassignment or counting across scopes. A duplicate with a different identifier or outside this host is not detected.

Portable JSON export includes trust configuration, rows and witness; restore into an empty SQLite journal verifies all history against independently supplied trust and witness. Never bootstrap authority from the export alone. After an interrupted acknowledgment, recoveryCandidate verifies the old trusted prefix and returns a proposed suffix for explicit host review. It does not update a witness or decide which valid fork is legitimate. The latest witness must be retained separately by a trusted host; SQLite alone cannot defend against a simultaneous rollback of journal and witness.

## Native test receipt

Linux container, Node v22.16.0 (node:sqlite experimental), SQLite 3.49.1. Retained exact local IP-019 and original engine files checked by native git hash-object against previously read GitHub blobs:
- IP-019/decision.cjs 6a5d2ec4bec0800662736ab51640a29bd59927d5
- IP-006/engine.cjs 22d0963ed18c04cde22cd8b3ada4a9f8829f64e6
- IP-006/fixture.cjs 8b4fd7425ede03d3a5d64bac2e502fb55e40ed2b
- IP-012/engine.cjs c1c52887a0170ff02916caae2be42c5a06d2633d

From IP-020 alongside the original phase directories, run node --no-warnings test.cjs on Linux with Node 22.16.0. Native test suite executed twice, both 32/32 checks passing and identical stdout bytes; earlier 30-check version also passed twice. Test code generates ephemeral fictional keys, stores temporary databases and deletes them. Crash challenges instrument the actual SQLite COMMIT call in a subprocess and kill the process with SIGKILL immediately before or after commit; precommit journal remains unchanged; postcommit suffix is recoverable and old witness cannot yield a report. Race uses two separately spawned processes with valid but competing approve/revise events at same head; one commits and one rejects stale checkpoint. The winner is intentionally nondeterministic; test output does not assert a fixed winner. This is not a physical power-cut or disk failure test.

Exact native file blobs transferred back to GitHub:
- store.cjs ad557369861a2e51359a0f108c28ea75157f133a
- test.cjs ad0c54950c00c600ce7e7500725768cfe808b591
- results.json 0277a5301692a97b9a034e727bbc9b79c7f826d5

## Findings

Access fixture: five actual claims, INR 50,000 lower matched fictional household expenditure; five additional unpaid hours preserved as adverse. Corrected observation INR 49,000 lower after fresh attestations and reviewer approval; claim ownership retained. Procurement: twelve actual claims, INR 1,800 quoted-counterfactual comparison; one invoice marked unpaid. Separate tests isolate reuse of invoice ID even when all other references change and reuse of payment reference even when invoice ID changes. Export and restore reproduce exact report. Modified export, stale snapshot, competing fork under current witness and direct SQL mutation rejected. No actual payment, delivery, consent, savings or welfare demonstrated.

Negative control: with authorized synthetic keys, deliberately false fictional evidence (actual cash and receipts set to one paise) still passes the structural verification and yields 9,999,999 paise lower fictional expenditure. Signatures authenticate control of keys and exact assertions, not independent people, physical facts or valid consent. This is a retained failure boundary, not a deployment vulnerability or real economic transaction.

## Remaining blockers and choices

I selected local SQLite rather than a blockchain, fixed host config, conservative claim ownership, one source key per kind, and bounded full replay (max 16 policies, 256 journal rows, 64 events per decision inherited from IP-019) without external governance review. All test keys originate in one process; no independent human operator or authority qualification. The external witness is an API argument held by the test harness, not a durable independently governed witness service. No multi-host synchronization, issuer identity enrollment or rotation/revocation, encrypted storage or access control, independently authenticated actual documents, verified source clock, baseline-source attestation, alias resolution, partial allocation, appeals/withdrawal workflow, availability or production security assurance. Whole log verification can be costly; denial-of-service bounds incomplete. The store uses experimental Node SQLite API; Windows crash behavior, full-clone native replay, real hardware power loss, corruption recovery and independent export interpretation untested. Opening a store is not authentication; external trusted caller and correct filesystem custody required. An attacker with authority over both store and witness can undermine the model. No operational personal data should be placed in this synthetic append-only history. Prior IP-017 licensing, legal/ethics/host/exit and IP-018 replay blockers remain. No legal or release claim.

## Next phase IP-021

Prefer a small usable noncritical procurement workflow over more infrastructure in isolation: participant-facing fictional offer, consent, authorization, evidence receipt and dispute journey; manually check time and effort, portable exports and human control. Include a clear host witness/custody procedure and source enrollment/withdrawal boundaries before any actual field use. Evaluate whether safeguards create too much participation burden and whether shared invoice allocation can be supported without double counting. No contact or real pilot without appropriate approval.
