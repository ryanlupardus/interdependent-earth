# CND-011 — Accountability without surveillance

2026-12-13 | Source-grounded design audit and finite evidence-projection counterexamples. Extends [CND-010](../CND-010/README.md) and [CND-009](../CND-009/README.md), and connects to the existing [IP-043 workspace](../../interdependent-prosperity/IP-043/README.md). No field data, real participants, new operational cryptographic protocol, independently governed service, security certification, priority claim or deployment authorization. CND-002 and CND-003 remain proposed.

## 1. Question

Can people hold an institution accountable without making their own lives comprehensively legible to that institution or to the public? Public transparency of rules, powers and institutional performance need not mean public exposure of individual records. Case-specific review may require relevant evidence, under lawful and appropriately restricted access. Avoid both compulsory surveillance and privacy arguments that shield institutional wrongdoing. A person can choose whether to share additional context, seek help, and contest a decision; no claim of an absolute right to withhold operationally necessary information or to receive unsafe or unauthorized services.

CND-010 demonstrated in a fictional service that changing the architecture may reduce required information. CND-011 asks whether the institution can still be held responsible for decisions and omissions. Instead of another generic allocation optimizer, this phase examines an existing repository implementation, isolates the exact evidence gap, and defines a qualification gate for a future correction mechanism.

## 2. Prior-art review

Scoped public source and abstract review, December 13, 2026:

- Kroll, Huey, Barocas, Felten, Reidenberg, Robinson and Yu (2017), [Accountable Algorithms](https://pennlawreview.com/2017/02/23/accountable-algorithms), develops technological methods for procedural verification, including commitments and proofs without indiscriminate source/data disclosure. Privacy-preserving verifiability is established; do not invent a new cryptographic protocol or claim priority.
- Binns (2018), [Algorithmic Accountability and Public Reason](https://doi.org/10.1007/s13347-017-0263-5), connects accountability to defensible justifications owed to decision subjects. De Laat (2018), [Algorithmic Decision-Making Based on Machine Learning from Big Data: Can Transparency Restore Accountability?](https://doi.org/10.1007/s13347-017-0293-z), describes limits and privacy tradeoffs of full transparency and the role of qualified oversight.
- Alfrink, Keller, Kortuem and Doorn (online 2022, volume 2023), [Contestable AI by Design: Towards a Framework](https://doi.org/10.1007/s11023-022-09611-z), situates meaningful contestation within an ongoing procedural relationship, not merely a human-in-the-loop or explanation field.
- Karusala, Upadhyay, Veeraraghavan and Gajos (2024), [Understanding Contestability on the Margins](https://crcs.seas.harvard.edu/publications/understanding-contestability-margins-implications-design-algorithmic-decision), qualitative work in rural India and urban US public services, describes barriers to contestation and intermediaries' support. A technical receipt alone does not establish effective access to justice. Do not infer findings for a particular proposed community or assume endorsement.
- Di Salvo (2026), [Beyond Algorithmic Transparency: Behavioral Administrative Burdens, Contestability, and Citizen Trust in AI-Assisted Public Decisions](https://doi.org/10.25115/056c1m75), proposes a prospective field experiment on explanations, guidance and friction; not observed field results. Procedurally meaningful correction is an established research objective.
- [RFC 9162, Certificate Transparency v2 (2021)](https://www.rfc-editor.org/rfc/rfc9162.html) uses signed timestamps, later inclusion verification and monitors. It also explicitly notes privacy risks of querying for proofs, inconsistent views, and reliance on corrective action outside the log. Its public certificate context differs materially from private service appeals.
- [RFC 9943, An Architecture for Trustworthy and Transparent Digital Supply Chains (2026)](https://www.rfc-editor.org/info/rfc9943/) specifies signed statements and receipts that attest registration in verifiable data structures. Registration receipts are not proof that all real-world events were registered, statements are true, or remedies were carried out.

These sources already establish accountability without blanket public data disclosure, contestability, cryptographic commitments, receipt-based transparency and independent monitoring. The elementary indistinguishability argument below is not new mathematics. Our proposed incremental contribution is a repository-specific application: distinguish decision history verification, recoverable admission of rights-sensitive requests, deadline-based unresolved status, substantive review and remedy execution, under the CND constraints on disclosure, voluntary participation and service continuity. A receipt is not a novel replacement for an accessible appeal procedure. No priority or superiority is established. Reuse established transparency and contestability practices where possible.

## 3. Actual repository source review

Read the published IP-043 app, its test source and RESULT.md, IP-042 README and participation adapter, and the integrated synthesis on the current research branch. The [source audit](source-audit.json) retains ten exact substring matches with Git blob SHA and line number. This is static source inspection, not a new execution of IP-042/043, an exhaustive code audit, or an assertion about an operational service.

| Existing behavior | Evidence / qualification |
| --- | --- |
| One process simulates all roles and creates their keys | IP-043 app.cjs line 12 and RESULT.md; actual independent identity and custody are unresolved. |
| Historical exports explicitly marked not current | app.cjs line 38; internal consistency under embedded trust is not proof of currentness or real authority. |
| Form checkpoint compared to current head | app.cjs line 25; stale-form rejection is a useful concurrency safeguard, not itself denial of a right if a usable retry exists. |
| POST acts before redirect; errors can return 409 or 503 | app.cjs lines 37–38; the reviewed route does not implement a separate independently witnessed admission receipt before processing. An error message is not a durable evidence-of-admission guarantee. |
| Withdrawal state transition exists | IP-042 participation.cjs line 21; limited to eligible state and approved choice. |
| Ordinary appends blocked at 23, final slot reserved for dispute; event replay bounded to 24 | participation.cjs lines 13,38, and IP-043 RESULT.md line 11. Existing documentation already identifies capacity-blocked withdrawal and lack of durable migration. Do not rebrand these known issues as discoveries. |

No changes were made to IP-042, IP-043, the economic logic, signatures, permissions or archived histories. These checks identify a design boundary; they do not prove an actual request was omitted, that an exploit occurred, or that any individual was harmed.

## 4. Three distinctions that a verifiable record cannot eliminate

Let h be a complete real-world history (including attempted admissions, accepted appeals, decisions and execution). Let E(h) be the evidence accessible to a particular observer. If E(h1) = E(h2) but a relevant fact differs, no rule using only E can reliably distinguish the fact in both histories. This is an elementary identifiability argument, not a claim of novel mathematics. It concerns evidence in a declared observation model, not impossibility of gathering any other evidence.

A. **Admission:** no request and a request blocked before any independently available admission evidence can have identical recorded histories. A complete, consistent log of recorded events does not prove that every attempt was accepted. Accessible alternative intake and assisted contestation matter at this boundary.

B. **Resolution:** if an authenticated, case-bound admission receipt with a deadline is accessible, the holder or authorized reviewer can identify a missing verified response after that deadline. A retained operator receipt may already suffice for this narrow observation; independent custody can preserve the evidence when the holder loses access or the operator withholds it. Lack of a verified response is not necessarily proof no response exists; fresh, reliable access to the review record is needed. Even a timely recorded denial may be legitimate or erroneous. Review the substance separately.

C. **Execution:** a recorded grant and an actually delivered remedy are different. A valid signed grant may be identical in both histories. Independent evidence of performance and accessible confirmation/dispute are necessary; a receipt cannot guarantee a material result.

These boundaries are not abolished by cryptography. A receipt can authenticate an assertion under a trusted key, not establish whether its underlying facts are correct. An append-only log can reveal inconsistencies in registered evidence, not all unregistered actions. Deadlines, authority, independent time/custody, record availability, adjudication, confidentiality, and material execution need their own qualification.

## 5. Finite evidence-projection check

[evidence.mjs](evidence.mjs) enumerates eleven fictional traces. Three observation modes are compared: decision history only; history plus an available authentic holder receipt; history plus available holder receipt or recoverable independent witness evidence. A receipt records a scoped admission and deadline. All modeled receipt/response evidence is assumed authentic, correctly bound and available when indicated; no actual crypto, network, clock, identity, log consistency or privacy guarantee is implemented. The matched terminal record is assumed accessible to the observer. No probabilities are assigned to losses, blocked requests or outages. Status indicates evidence standing only.

| Trace comparison | History only | Holder receipt | Independently recoverable evidence |
| --- | --- | --- | --- |
| No request vs blocked before admission | indistinguishable | indistinguishable | indistinguishable |
| No request vs admitted overdue with receipt retained | indistinguishable | distinguishable | distinguishable |
| No request vs admitted overdue, holder lost receipt, witness reachable | indistinguishable | indistinguishable | distinguishable |
| No request vs admitted overdue, holder lost receipt, witness unreachable | indistinguishable | indistinguishable | indistinguishable |
| Timely grant delivered vs grant not executed | indistinguishable | indistinguishable | indistinguishable |

The model also distinguishes admitted pending, admitted overdue without verified resolution, recorded timely decisions and recorded late decisions. A recorded decision without admission/deadline evidence cannot be classified as timely. No evidence of admission is NOT proof that no attempt occurred. A recorded decision is NOT proof of a sound decision or delivered remedy. Time is a toy period counter, with the deadline inclusive. The deliberately omitted facts are part of the constructed ground truth, not information the observer receives.

Seventeen targeted assertions passed, covering the equivalence classes, deadline handling, the retained operator-receipt case, witness recovery and failure boundaries. [Retained output](results.json). These are finite counterexamples, not a performance benchmark, empirical trial or implementation of an intake system.

## 6. Proposed design gate for IP continuation

Before permitting real economic decisions, define the following contract and qualify it independently. This is a proposed acceptance gate, not new cryptographic infrastructure.

1. **Public institutional commitments:** publish clear rules, relevant policy/version changes, permitted discretion, review authority, deadlines and appeal routes; publish appropriately aggregated performance, missing-evidence counts and limitations. Do not publish detailed household records, private reasons, signatures identifying individuals, case identifiers or small-cell outcomes by default. Aggregates can disclose information in small populations; review disclosure risk.
2. **Private, recoverable admission:** after genuine acceptance, provide the person with an accessible receipt binding the authorized issuer, case-scoped unpredictable handle, request type, relevant version/checkpoint and deadline. Keep sensitive case materials under separate restricted access. An independently governed reviewer or intake route should be able to recover evidence with a legitimate claimant's authorization. Use vetted standards for signing, commitment hiding and key management rather than inventing primitives. Low-entropy personal fields must not be exposed by bare hashes; handles and metadata can themselves be identifying. The receipt is not an obligation to own a smartphone or keep a secret safely forever.
3. **Independent and accessible route:** accept a rights-sensitive request through a channel that does not share the ordinary workflow's capacity failure, and provide a non-digital, supported path for people unable to use the system. Test whether it remains genuinely reachable, not simply labeled independent. Respect recipient consent, accommodations and lawful authority; no central surveillance dossier. A backup channel has its own finite capacity and costs. Do not promise infinite admission or uninterrupted operation.
4. **Safety at capacity:** reserve or migrate durable capacity for withdrawal, dispute and correction before taking on obligations. If bounded storage, staffing or custody cannot support outstanding rights, stop new commitments and use the agreed manual recovery/continuity process. Do not misrepresent an admission receipt as actual withdrawal, do not bypass IP-042 limits, and do not override legitimate safety or contract boundaries. Prove actual recourse and timely review within a predeclared load and outage envelope.
5. **Response and review:** bind reasoned response to the precise request, applicable rule and legitimate evidence; allow affected people to challenge incorrect facts, withheld context, unreasonable rules and undue delays. No penalty for requesting review. A denial may be correct. Staff and resource an authorized independent review function with actual corrective powers, not just an AI explanation or a nominal reviewer.
6. **Remedy verification:** distinguish authorized correction, scheduled implementation and actual performance. Keep unresolved outcomes explicit; never close the matter solely because a receipt says a remedy is approved. Preserve an ordinary route to evidence and challenge without demanding unrelated personal information.

Proposed acceptance cases for a later isolated, synthetic replay against the actual implementation: (i) stale form with accessible retry, (ii) eligible withdrawal at archive count 23 and at exhaustion, (iii) accepted dispute followed by correction when no ordinary append slot remains, (iv) admission followed by missing response, (v) lost holder evidence, (vi) independently held stale or conflicting checkpoint, (vii) inaccessible alternative route, (viii) valid approval with failed remedy performance, (ix) unauthorized access to another person's case, (x) public aggregate small-cell leakage review. Cases (ii) and (iii) already have known unresolved boundaries in the current repository. For each case, define expected evidence, service behavior, authorized human escalation and privacy boundary; record blocked/unknown separately. Do not interpret a hypothetical status as fulfillment of the test.

Measure actual administrative burden and differential access to support. A field study would require host and participant consent, ethical and legal review, data minimization, authorized staffing and independent assessment; no participation or service interruption in this phase. If a conventional manual appeal with existing receipt and oversight practices is cheaper and better, use it. Do not claim novelty if established frameworks already provide these decisions.

## 7. Reproduction and status

Run from repository root:
```sh
node research/civilizational-nondependence/CND-011/evidence.mjs
```

The authoring JavaScript runtime executed the 17 checks. The ten source predicates were checked against freshly fetched files. Native Node, CI, full IP replay, authenticated users, independent custody, actual intake/withdrawal and end-to-end privacy/security tests remain pending. No operational code changed; only the research files and index are added. The next useful step is a bounded, independently reviewed continuation/appeal design and actual native qualification of these cases, not further generic simulations. In particular, the CND-002 procurement comparison and CND-003 experiential study have not been conducted.

The philosophical objective is asymmetric legibility: institutions should justify the exercise of their power and support correction, while people should retain private space and the freedom to remain incompletely known. The test is whether a person can challenge a consequential decision without accepting unnecessary surveillance or surrendering the conditions of ordinary life.
