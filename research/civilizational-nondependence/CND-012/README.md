# CND-012 — Institutions that retain the capacity to be challenged

2026-12-13 | Source-grounded bounded workflow analysis and native independent mathematical verification. Builds on [CND-011](../CND-011/README.md), [CND-008](../CND-008/README.md) and [IP-042/043](../../interdependent-prosperity/IP-043/README.md). No actual withdrawal, dispute, economic decision, field data, rights-expiry policy, deployment authorization, or scientific priority claim. CND-002 and CND-003 remain proposed.

## 1. Question and prior-art boundary

An institution may recognize individual rights while exhausting the resources needed to honor those rights collectively. Can its ordinary admission of new commitments preserve enough resources to execute every required withdrawal or correction path under a stated workload envelope? The aim is to constrain institutional expansion, not the exercise of rights. If the envelope is exceeded, the obligation does not disappear. A genuinely accessible continuation, migration or manual route is required; suspend new commitments rather than treating a bound as permission to refuse an outstanding right.

Scoped review of publicly accessible abstracts and webpages, December 13, 2026:
- Anton Abramov (September 3, 2026), [The Capacity to Lose — Portfolio-Level Contestability in Automated Administration](https://ssrn.com/abstract=7408998), working paper. This is exceptionally close prior art: the proposal limits scaling of administrative power by collectively exercisable contestation rights, and treats different capacities as bottlenecks rather than substitutable totals. Do not claim novelty for the general principle. Its legal/normative argument is not itself evidence of actual operational capacity.
- Finkel and Madduri (1987), [An efficient deadlock avoidance algorithm](https://doi.org/10.1016/0020-0190(87)90195-5), extends the Banker's safe-state test to calculate resources needed for completion. The Banker's algorithm commonly assumes resources are released on process completion; append-only record capacity in this fixture is consumed and not recovered.
- [A novel resource management technique for deadlock-free systems (2021)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8107812/) studies reservation pools and deadlock avoidance. Reserve-based safe admission is established.
- [Beyond Algorithmic Transparency: Behavioral Administrative Burdens, Contestability, and Citizen Trust in AI-Assisted Public Decisions (2026)](https://ojs.ual.es/ojs/index.php/eea/article/view/11800) proposes an empirical study of converting information into correction, explicitly including procedural friction and workload. It is a proposed evaluation, not observed results.
- [From risk lists to answerable decisions (2026)](https://www.nature.com/articles/s44573-026-00053-7) treats effective oversight as conditional on authority, evidence, competence, time, independence and traceable correction. Institutional oversight must not be reduced to software record capacity.
- Existing [CND-011](../CND-011/README.md) already established the distinction between admission, recorded resolution and delivered remedy; IP-042/043 documentation explicitly identifies the archive-capacity limitation. Do not label that known defect a new discovery.

The incremental contribution is a small source-specific reservation calculation for IP-042's non-replenishing archive and the bounded correction paths of an abstracted workflow. The recursion, monotonicity and worst-case accounting are elementary and not claimed as new mathematical techniques. No exhaustive novelty search, superior performance, legal sufficiency, or empirical effect is established. If standard workflow verification and resource reservation supply the same answer, reuse them. The closest working paper makes the broad conceptual claim nonnovel.

## 2. Actual source boundary

The current branch's IP-042 participation.cjs (Git blob bb661db0fb557a8aee160326a1a86f14b10a8d69) was fetched and inspected again:
- line 13 bounds upstream event replay to 24;
- lines 20–24 implement authorization, withdrawal from PROPOSED/APPROVED, observation (including correction from DISPUTED), acceptance and dispute from OBSERVED/ACCEPTED;
- line 30 requires a comparable accepted calculation for the accounting report;
- line 37 distinguishes ACCOUNTING_REVIEWED as a displayed state from the underlying ACCEPTED state;
- line 38 blocks ordinary archive append/review when pin.count >= 23 and permits an eligible dispute to use the final slot. The outer archive count includes accounting reviews, not only upstream events. The IP-043 RESULT.md already documents inability to continue correction/withdrawal at capacity.

See [the previous static source audit](../CND-011/source-audit.json). This phase does not change the implementation, waive signature/state/quality constraints, reproduce the full native IP code or establish reachability of every hypothetical count-state pair. We abstract only archive consumption along the post-authorization paths, conditional on valid authorized inputs, successful comparable corrections and review. The abstract terminal REVOKED means a withdrawal is recorded, not necessarily all contractual and material consequences settled. REVIEWED means a comparable accounting review is recorded, not that the participant's rights expire. Upstream capacity is not increased by any modeled change.

## 3. Finite model

Let c be the number of used archive records, with physical capacity 24. Compare the existing wrapper-style last-slot reservation with a counterfactual rule allowing any otherwise valid abstract event up to count 24. The latter is a thought experiment, not a recommendation to bypass the actual wrapper or remove the last dispute slot.

State graph (each transition consumes one outer archive record):
- APPROVED -> REVOKED via withdrawal, or OBSERVED via observation.
- OBSERVED -> ACCEPTED via acceptance; optional dispute -> DISPUTED.
- ACCEPTED -> REVIEWED via accounting review; optional dispute -> DISPUTED.
- REVIEWED may finish the modeled path, or take an optional dispute -> DISPUTED. This represents the underlying ACCEPTED state even after an accounting review.
- DISPUTED -> OBSERVED via corrected observation.
- REVOKED terminates this simplified path.

Assume all regular paths continue to review or recorded withdrawal if desired; actual staff response, consent, valid comparable data and execution must be verified separately. No repeated review without a new accepted observation, other ordinary edits, overlapping cases, simultaneous append races, bytes/retention, deadlines, competing external obligations, or unavailable data/staff are modeled. For an already DISPUTED state, the entering dispute has already consumed its record. Let k be the maximum number of further dispute events in this *test envelope*, including zero. This does not grant an institution the right to cap appeals.

Define R(s,k) as the maximum number of records consumed by a complete allowed continuation from state s with at most k further disputes. Recurrence:
    R(s,k) = max(0, max_{(e,t,j) in Next(s,k)} [1 + R(t,j)]).
The second index strictly decreases at each dispute; otherwise states progress toward review or withdrawal. Finite enumeration is therefore possible.

For REVOKED, R=0. For the other five states the exact closed form in this abstraction is:
    R(s,k) = b(s) + 4*k
with b(APPROVED)=3, b(OBSERVED)=2, b(ACCEPTED)=1, b(REVIEWED)=0, b(DISPUTED)=3.

Proof sketch: with no further dispute, the longest path reaches REVIEWED via the remaining ordinary operations; from APPROVED a shorter branch withdraws. From REVIEWED a dispute followed by corrected observation, acceptance and accounting review adds four records. Moving a dispute earlier cannot add more records than the longest ordinary path followed by that full four-step cycle; induction on k establishes the upper bound, and the path completing review before each further dispute attains it. REVOKED has no modeled continuation. This is an exact result of the stipulated transition graph only.

When R>0 the longest path ends in an ordinary append, so the existing last-slot reservation allows **all** modeled continuations iff c+R <= 23. The unrestricted counterfactual allows all iff c+R <= 24. When R=0 no further records are needed, and a hypothetical existing state is trivially capacity-safe even at c=24 under this limited criterion. A safe result does not show a count/state combination is reachable, that the actual lower-layer append succeeds, or that real rights can all be exercised.

Admission guard: before creating a new commitment or consuming another ordinary record, include the new action's cost and check the resulting outstanding continuation burden. Preserve it against every permitted branch; ordinary work cannot consume reserved completion capacity. For independent overlapping cases sharing one non-replenishing record pool, the sum of their worst remaining record demands is a sufficient reservation if the declared paths can execute together and all other constraints are satisfied; it is exact only if their worst paths can jointly occur and costs add. Do not double count mutually exclusive branches within a single case. Review staffing, clocks, lawful authority and materials are separate resources. This phase does not claim a full concurrent scheduler or deadline proof.

## 4. Results

Exact worst-case future records required:

| Current modeled state | Zero further disputes | One further dispute | Two further disputes | Three further disputes |
| --- | ---: | ---: | ---: | ---: |
| APPROVED | 3 | 7 | 11 | 15 |
| OBSERVED | 2 | 6 | 10 | 14 |
| ACCEPTED | 1 | 5 | 9 | 13 |
| REVIEWED | 0 | 4 | 8 | 12 |
| DISPUTED | 3 | 7 | 11 | 15 |
| REVOKED | 0 | 0 | 0 | 0 |

For one further dispute, maximum used count under the existing wrapper is 16 at APPROVED, 17 at OBSERVED, 18 at ACCEPTED, 19 at REVIEWED, and 16 at DISPUTED. These are conditional post-action thresholds, not observed states or recommended universal limits. For example, a REVIEWED state at count 20 can accept a dispute locally, but it cannot guarantee completion of the four-record correction path. At count 23 the dispute may be recorded at count 24; no ordinary correction can follow. At OBSERVED/count 22 acceptance is permitted, but even with k=0 it can exhaust the remaining ordinary slot and block accounting review. At count 23 an otherwise eligible ordinary withdrawal is blocked. These are model/source consequences, not new native IP-042 tests.

A reservation of one slot for dispute admission is not a reservation for correction. The entire correction path has a four-record burden in the reviewed comparable-outcome fixture, and an already admitted dispute still needs three. More records alone do not ensure that a correction is accurate, timely or executed.

Enumerated 6 abstract states x 4 dispute envelopes x 25 archive counts x 2 admission rules = 1,200 parameter combinations. The existing-rule abstraction classified 425/600 as capacity-safe and the unrestricted counterfactual 444/600. These counts reflect a chosen exhaustive toy grid including unreachable state/count combinations and terminal cases; they are not probabilities, effect sizes, or evidence that lifting the last-slot guard makes actual services safe.

## 5. Reproduction and verification

Run from repository root:
```sh
node research/civilizational-nondependence/CND-012/capacity.mjs
python research/civilizational-nondependence/CND-012/verify.py
```
[JS state-recursion model](capacity.mjs), [retained results](results.json), [independent Python path enumeration](verify.py).

The JS authoring runtime passed 1,232 assertions (24 closed-form checks, 1,200 capacity classifications, eight targeted/checksum checks). Native Python separately enumerated all 244 complete paths summed across the 24 state/envelope pairs, replayed each applicable path against both capacity rules for every count, and passed 1,224 assertions. Both methods returned 1,200 rows, 425 and 444 safe rows, and the same compact-grid FNV-1a checksum 9d9cee9a (noncryptographic, not proof of exact file equivalence). The uploaded Python source matched the actual executed source's Git blob 71b4eb32ee5bed4dd6527bcede45f3221b93ffda. Its optional exact retained-JSON comparison was not executed natively because the adjacent retained file was absent; native Node and repository CI also remain pending. No actual IP integration or operational validation. The common transition model is authored, and neither implementation validates its omitted assumptions.

## 6. Next engineering gate

Do not adopt the bounded counterfactual as production authority. A finite append-only archive cannot support unbounded future valid corrections without a continuation mechanism. Preserve independently verified checkpoint and prior evidence across migration; ensure old valid histories cannot masquerade as the current one. Freeze new obligations while known outstanding rights lack a viable continuation route. Plan capacity in both records and bytes, reviewer labor, deadlines and independent custody. No promise of unlimited availability. Existing participants should have an accessible, authorized path for outstanding withdrawal or review even when ordinary workflow admission stops, without waiving contractual, safety, privacy or legal constraints.

Before changing the actual workspace, reproduce IP-042/043 with a pinned offline bundle and native tests at boundary counts, then design a recoverable migration/continuation contract and independently governed intake. Test correction, stale and conflicting checkpoints, crash/restart, resource exhaustion, simultaneous requests and manual fallback, separately from the economic arithmetic. Compare with conventional manual review. A proposed quota is not a reason to deny a valid appeal. Stop if no credible continuation exists; preserve unresolved cases. Fieldwork requires lawful and independent authority, consent and actual capacity, not a synthetic proof.

The philosophical implication: an institution's maturity includes its ability to sustain the rights that constrain its power. It should be capable of growth without consuming the resources people need to say no.
