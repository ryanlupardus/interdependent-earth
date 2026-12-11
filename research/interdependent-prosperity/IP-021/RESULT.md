# IP-021 — Community purchasing application

2026-12-10. SYNTHETIC_WORKFLOW_AND_HTTP_TESTED / FULL_BROWSER_AND_REAL_USE_BLOCKED. Parent IP-020 e1a8f66054c8fb2cf3592444bacd4501b1b92c95 (draft PR #20). Additive prototype; no historical modifications, Core imports, live purchases, personal data, field testing, licensing or deployment.

## Run the local demonstration

Use a trusted local checkout containing this branch and Node v22.16.0 with built-in experimental SQLite. From this directory:

```sh
node --no-warnings app.cjs 8787
```

Open http://127.0.0.1:8787 in a local browser. One fictional session, one trusted operator acting all roles. Do not enter real data or expose the server to another interface or users. Choose quantities (zero opts out), review the offer, approve or decline as each selected household, simulate supplier acceptance and reviewer authorization, record fictional costs and delivery, review and challenge. Save both the JSON records and separate demo verification pin before closing; normal shutdown deletes temporary local session storage, and keys are not retained. A fresh launch starts a new fictional session. Export verification via workflow.cjs verifyPacket(packet,pin) restores the journal into a new temporary SQLite database and checks participant receipts. The pin must be obtained from trusted custody separately; the two files from this simulation are not independent institutional custody.

## Design

Real pinned IP-006 planning and reconciliation, IP-019 decision signatures and IP-020 transactional custody, not a mock economic calculator. Four fictional households, two invented fixed group quotes, one rice purchasing cycle with fictional dates January 10–15, 2027. Original engine chooses the best eligible group; no current local market claims. Every included household signs the exact proposal digest or declines, simulated supplier separately accepts, reviewer authorizes only after all required choices. A decline cancels the offer; no automatic redistribution. Zero quantity before planning excludes a household. Withdrawal before delivery revokes authorization. Participant challenge and withdrawal receipts bind the relevant event and are linked by digest in the reviewer record. IP-020 observation attestations refer to the exact participant and supplier receipt digests. Economic result only after reviewer acceptance. Short delivery abstains. Dispute suspends accepted result and correction requires fresh observation and review. Export includes public keys, choices, actions and original journal; separate simulated pin commits to choices and actions plus current journal witness. No private keys exported. The participant gate is enforced by the IP-021 application and export verifier, not by an independent IP-020 security boundary. Choices are held in process memory. No real authorization.

## Native technical receipt

Direct GitHub clone failed DNS. Transferred exact source text at pinned parent through connector, checked Git blob IDs natively before running:
- IP-006/engine.cjs 22d0963ed18c04cde22cd8b3ada4a9f8829f64e6
- IP-012/engine.cjs c1c52887a0170ff02916caae2be42c5a06d2633d (loaded by store, not new access study)
- IP-019/decision.cjs 6a5d2ec4bec0800662736ab51640a29bd59927d5
- IP-020/store.cjs ad557369861a2e51359a0f108c28ea75157f133a

Linux, Node v22.16.0. From IP-021 run node --no-warnings test.cjs and node --no-warnings http-test.cjs. Final native workflow suite 21/21 twice with byte-identical output. Native Node loopback HTTP suite 14/14 twice with byte-identical output. Tests exercise actual SQLite append, restore and signatures; HTTP POST/redirect, origin and token rejection, server-side authorization, display and export. These are separate named suites, not independent empirical observations. Browser-test.py was attempted against actual loopback app; Chromium navigation failed ERR_BLOCKED_BY_ADMINISTRATOR before interaction, and the first shutdown timed out (cleanup improved afterward). No full browser interaction pass claimed. The browser script remains unqualified. Static Chromium render QA uses emitted HTML only: set IP021_RENDER_DIR to an existing directory when running http-test.cjs, then python render-check.py <directory> with Playwright/Chromium installed. Rendered reviewed screen 1200x900 and declined screen 390x844; no whole-page horizontal overflow. The table is horizontally scrollable at narrow widths; human usability, keyboard/accessibility and local-language review not tested. No security qualification. No actual participants or timing study.

## Economic result and burden

Synthetic default: 4 households, 50 kg. Individual quotes INR 3040; selected group quote INR 2858; projected difference INR 182 (5.99%). Add an unexpected INR 30 charge to the smallest household: recorded incurred costs INR 2888, difference INR 152 (5%); one household loses INR 7; one invoice marked unpaid. Individual differences INR -7, 38, 53, 68. Correction removing fictional charge restores INR 182 difference and retains history. Not observed cash savings, causal impact, supplier viability or actual household welfare.

At an illustrative marginal cost of INR 120/hour, INR 152 would cover 76 additional person-minutes not already included in recorded costs. At INR 60/hour 152 minutes; at INR 180/hour about 50.67 minutes. Count incremental time only, compare with ordinary purchasing, don't double count existing modeled coordination charges. Nine successful screen actions in default scripted journey (one batch requirement submission, four choices, supplier acceptance, reviewer authorization, observation, reviewer acceptance) and four journal events. These are counts, not measured effort; extra field entry, independent source verification, correction, learning, and waiting may dominate. No productivity improvement proven. A loss by even one household warrants investigation rather than celebrating net total; no redistribution rule assumed. Supplier welfare and ecological effects unknown.

## Decisions and remaining blockers

Chose single-product cycle, four fictional households, fixed two suppliers, whole kg, a single-process local web app without external dependencies, cancellation rather than reoptimization after decline, INR 120/hour illustrative burden, and source attestations generated by demo keys. All keys and authorities simulated in one process. No real user authentication, separate supplier submission portal, per-person privacy boundary, durable participant/witness custody, payment integration, source-document verification, shared invoice allocation, multilingual interface, production data recovery, security or legal review. The app deletes normal-session data, so prior IP-020 transactional tests do not qualify app crash recovery. A compromised local process can forge all simulated roles. Source truth remains unresolved; do not run with operational records. Source identity and independent issuer review, external trust custody and exit rights require host approval. No changes to earlier full-replay gate (12 native phases outstanding), IP-017 rights/ethics/legal gates or deployment status. No public release or institutional contact.

## Next IP-022

Stop adding abstract infrastructure. Qualify the economics and practicality of a narrowly scoped real-world *pre-pilot* without collecting personal records: documented local quotation protocol (comparable grades, delivery, quantity, price and all marginal labor), manual comparator, process walkthrough using fictional records, cost/benefit and burden sensitivity across transaction sizes. Test fair allocation of shared invoices without double counting, and remedies for individual losses. Seek host-specific authorization, legal and privacy review and independent operators before any actual household study or purchasing. If actual coordination effort consumes the gain, stop or redesign instead of claiming success.
