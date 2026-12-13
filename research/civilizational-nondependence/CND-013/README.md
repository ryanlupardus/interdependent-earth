# CND-013 — Optimizing conditions, not life itself

2026-12-13 | Source-derived fictional procurement audit. Extends [CND-006](../CND-006/README.md), [CND-009](../CND-009/README.md), [CND-012](../CND-012/README.md). No real offers, purchases, participants, welfare effects, new operational authorization or claim of priority.

## 1. Question and prior-art boundary

Can economic optimization support an individual's own decisions instead of prescribing them? A service can optimize the costs, feasibility and quality of provisioning without maximizing a score of a person's life. Distinguish advice, conditional offers, jointly feasible agreements and an independently guaranteed right to choose. A high-scoring allocation is not consent. People can value factors outside the financial model; no explanation of their private purposes is needed here.

Existing research directly anticipates the general idea:
- [Capability approach (Stanford Encyclopedia, revised 2025)](https://plato.stanford.edu/entries/capability-approach/): Sen and Nussbaum distinguish opportunities to achieve from the actual achievements, including anti-paternalistic reasons for prioritizing capabilities.
- Kreps (1979), [A Representation Theorem for Preference for Flexibility](https://www.gsb.stanford.edu/faculty-research/publications/representation-theorem-preference-flexibility), examines menus under uncertain future preferences.
- Bossert, Pattanaik and Xu (1994), [Ranking Opportunity Sets: An Axiomatic Approach](https://doi.org/10.1006/jeth.1994.1045), and Pattanaik and Xu (2000), [On Diversity and Freedom of Choice](https://doi.org/10.1016/S0165-4896(99)00043-8), establish opportunity-set analysis and the importance of distinct alternatives.
- [Preference-Approval Structures and Opportunity Sets (2026)](https://doi.org/10.1007/s10726-026-10002-3) develops existing approaches to ranking opportunity sets, including freedom beyond utility. More options need not be universally preferred; voluntarily chosen delegation and commitments remain legitimate.
- Li, Chawla, Rajan and Sycara (2004), [Mechanism design for coalition formation and cost sharing in group-buying markets](https://doi.org/10.1016/j.elerap.2004.06.004), already examines coalition formation, incentives, stability, cost allocation and tradeoffs.
- Hezarkhani and Sošić (2019), [Who's Afraid of Strategic Behavior? Mechanisms for Group Purchasing](https://doi.org/10.1111/poms.12968), studies group purchasing with private preferences, ordering and cost-sharing rules.
- Liang, Ma and Xie (2014), [The informational aspect of the group-buying mechanism](https://doi.org/10.1016/j.ejor.2013.10.031), analyzes the ordinary-purchase versus contingent discounted group-buying distinction and social interaction around thresholds.
- Xu and Chen (2023), [Research on Optimal Group-Purchase Threshold and Pricing Strategy of Community Group Purchase](https://doi.org/10.3390/math11244951), analyzes threshold effects and consumer choices.

The idea of freedom through opportunities and the mathematical problem of contingent group purchases are therefore not novel. Our bounded contribution is to apply those established distinctions to the repository's actual fictional input fixture and stress arithmetic, explicitly auditing which choices are feasible together. This is a source-derived supplemental engineering check, not a new mechanism-design theorem. The result must not be interpreted as proof that more choices always increase well-being, or that the current engine coerces people. Prior phases already require voluntary opt-in, approvals, nonloss and withdrawal.

## 2. Source anchors and scope

Retrieved from the current research branch on 2026-12-13:
- [IP-041/scenario.cjs](../../interdependent-prosperity/IP-041/scenario.cjs), blob a0945385915aade2abb39cd80c6df8ec3cf76349. The example provides quantities 5,10,15,20 kg; ordinary price 6000 paise/kg plus 1000 paise freight per household; group coordination 200 paise per household; G1 5500 paise/kg, 10000 paise shared freight, minimum 20 kg; G2 5700 paise/kg, 4000 paise shared freight, minimum 10 kg; maximum 200 kg each.
- [IP-006/engine.cjs](../../interdependent-prosperity/IP-006/engine.cjs), blob 22d0963ed18c04cde22cd8b3ada4a9f8829f64e6. The existing engine enumerates eligible subsets and supplier quotes, requires at least two buyers, positive aggregate saving and no individual quoted loss, and returns a single best advisory proposal. Shared amounts are allocated proportionally with largest remainder and stable ID tie-break. The engine does not purport to reserve capacity or establish orders.
- [IP-033/workflow.cjs](../../interdependent-prosperity/IP-033/workflow.cjs), blob b733ae572ee28c48ad57d7d3c8235f306acdfeb0: existing fictional gate policy stressFixedPaise 3000 and stressPerKgPaise 50.
- [IP-023/gate.cjs](../../interdependent-prosperity/IP-023/gate.cjs), blob b25e8fc18fdd509b2e57331c9a4715d841d9bc8b: group stress screen requires positive aggregate base and stress difference and nonnegative individual base and stress differences.
- [IP-043/app.cjs](../../interdependent-prosperity/IP-043/app.cjs), blob b88c27090c1312db12be0cd67d1b17da2978780c: presents selected proposal and simulated individual decisions, distinct supplier and reviewer authorization; zero quantity opts out. Existing CND-011/012 document limitations on actual intake and archive capacity.

This is a static source review and independent calculation of the stated fictional numerical fixture. No actual native execution of the upstream IP engine, qualification history, signatures, archival workflow or HTTP interface occurred in this phase. All existing code is unchanged. The expanded model assumes ordinary purchases remain independently available, quotes are simultaneously compatible, each group may transact at most once, and each separately formed group incurs the full existing fictional stress surcharge. Applying that surcharge separately to concurrent groups is a new explicit modeling assumption; the existing gate evaluates a selected group, not this mixed-supplier model. Other costs, capacity conflicts, quality, timing, contract rights, actual evidence and supplier/worker welfare require separate checks. All costs are integer paise; no actual INR benefits are inferred.

## 3. Model: a choice is not necessarily independently guaranteed

Let F be the set of jointly feasible full household purchase profiles under the same declared service and cost constraints. Each profile assigns each household to ordinary purchase (0), G1 (1), or G2 (2). Let M_i be household i's offered set of routes. A route in the projection of F is possible for that household in at least one joint profile. But an independent-choice guarantee requires the stronger condition:

    M_1 x M_2 x M_3 x M_4 subset F.

This is an elementary product-set constraint, not a claim of novel mathematics. The necessity arises only when a menu purports to guarantee fulfillment of all choices independently. Conditional group offers do not need to satisfy this property if their conditionality is clearly disclosed, prices and members are recalculated, and all affected parties freely reconfirm. A choice of ordinary purchase in a failed group request must be separately authorized or explicitly preauthorized as an acceptable fallback; no silent reassignment.

If every household must retain the ordinary route and a supplier needs at least two participating households, any menu offering that supplier as an independent guarantee includes an infeasible profile: that household selects the supplier while every other household selects ordinary purchase. Therefore no such nontrivial independently guaranteed menu exists under these fixed constraints, even if every individual has some feasible way to use both suppliers. This structural result is not a reason to remove group offers; it is a reason to identify them accurately as contingent choices. A supplier accepting one household, separately funded standby demand, or a different contract can change the feasible set.

For every one of 3^4 = 81 profiles, recalculate each group's actual quantity, capacity, fixed freight allocation, coordination costs, and separately applied stress amount. Use deterministic integer largest-remainder splitting; each group must independently clear base and stress screens. Ordinary buyers keep their ordinary quoted costs. Include the all-ordinary profile even though it yields no saving; it is the refusal comparator, not a proposed group trade. For each of 4^4 = 256 combinations of per-person menus containing ordinary (four possible menus per household), check all included profiles. Count distinct real route labels rather than interface choices or repeated copies.

## 4. Executed findings

| Result | Count |
| --- | ---: |
| Full profiles | 81 |
| Base-screen feasible profiles | 27 |
| Stress-screen feasible profiles | 17 |
| Mixed-G1/G2 profiles passing base | 5 |
| Mixed-G1/G2 profiles passing stress | 0 |
| Independent menus containing ordinary, examined | 256 |
| Fully guaranteed independent menus under stress | 1 (all-ordinary) |

Each of the four households has ordinary, G1 and G2 in its projection of the stress-feasible set, yet those three options cannot be promised independently. The all-G1 50 kg profile remains the maximum modeled base saving among stress-passing profiles (INR 182 before, INR 127 after stress). All-G2 saves INR 142 before, INR 87 after stress. These are derived quote calculations, not independently qualified alternatives under the upstream eight-week gate. The extended menu adds no stress-passing mixed-supplier profile in this fixture. This is a negative result relative to the initial assumption that combining the two suppliers would expand feasible split allocations under stress.

Example: households of 5 and 10 kg choose G2, and households of 15 and 20 kg choose G1 (2211). All ordinary baseline costs are INR 310, 610, 910, 1210. After group-specific stress, costs are INR 312.83, 623.67, 890.22, 1186.28. Aggregate saving remains INR 27 but two households lose INR 2.83 and INR 13.67. The profile fails the individual/group stress screen. A global optimization of aggregate benefit alone would miss the distributional loss. This is an exact counterexample for stipulated costs, not a market finding.

Before any commitments, withdrawal of any one household from either all-G1 or all-G2 retains a stress-passing profile for the remaining three after recalculation. That is not a guarantee of all simultaneous withdrawals, unchanged quotes, timely reconfirmation, or lawful post-contract withdrawal. In particular the lone remaining group participant cannot satisfy the two-household rule. Any choice of a changed group requires a revised quote, verified availability and fresh consent. Do not interpret this calculation as authority to change actual orders.

## 5. Proposed application to existing platform

Retain the single best proposal as a useful recommendation, with its model objective disclosed. Add a separate conditional-alternatives view only if it creates actionable value in an independently qualified synthetic replay:
- Show distinct feasible joint profiles with individual costs, baseline, stress and capacity; distinguish valid-now proposal, conditional possibility and guaranteed entitlement.
- Keep ordinary access separate; do not manufacture a commitment, ask people to justify their tastes, or force group participation to maximize savings.
- Let participants choose or delegate; use explicitly conditional provisional choices before suppliers or buyers commit. Recompute changed groups and present fresh, complete costs. Require renewed acceptance; preserve existing signature and qualification gates.
- Verify supplier and ordinary-route joint availability, deadlines, comparable terms, all costs, privacy, fair compensation, remedy and withdrawal capacity before describing any alternative as actionable.
- Compare against the original single-proposal flow and a manual worksheet with the same information. Measure participant understanding of contingency, administrative burden, genuine choice and cost, not whether people conform to the recommendation. Consider manageable menu size and voluntary delegation. No claim that a larger interface is inherently preferable.

Do not bypass the upstream engine to execute an alternate allocation. Changing the signed planner's canonical proposal or reconciliation semantics would require separate review, appropriate versioning and native integration tests. No such changes made here. The existing 24-record limit must also be addressed before expanding options that could increase review/correction burden (CND-012).

## 6. Reproduction and limits

Run from repo root:
```sh
node research/civilizational-nondependence/CND-013/menus.mjs
python research/civilizational-nondependence/CND-013/verify.py
```

[JS model](menus.mjs) returned nine passing assertions, including a second coalition-mask enumeration of the stress-feasible profile set. The initial run expected a feasible mixed group and failed; the revised test records the falsified assumption. [Retained results](results.json) preserve every profile's costs and screen status, and all menu checks. An independently executed native Python fraction-based calculation reproduced 81, 27, 17, 5, 0, and 1 counts and the exact 27 base and 17 stress feasible profile identities; these identities were compared to the published JSON. The saved [Python verifier](verify.py) adds full per-row and menu comparisons for a later native run with the retained JSON. That added full comparison, native execution of the committed JS, CI and full IP replay remain pending. Both implementations use the same fictional assumptions; agreement does not qualify offers, entitlements, human preferences or economic effects.

The next useful gate is a bounded native replay of the existing procurement pipeline and conditional-choice prototype, not an additional generic simulation. Stop if the existing workflow and established group-purchasing methods already deliver equivalent practical choice with less burden. The CND-002 actual procurement comparison and CND-003 experiential study remain unexecuted.

The philosophical conclusion is normative: optimize provisioning constraints and expose genuine alternatives without requiring a person to live according to the optimizer's preferred solution. A person's decision is not an error merely because it does not maximize the institution's objective.
