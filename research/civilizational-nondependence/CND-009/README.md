# CND-009 — Purpose-neutral access and noninstrumental value

2026-12-13 | Conceptual synthesis and finite synthetic allocation experiment. Extends [CND-001](../README.md), [CND-006](../CND-006/README.md), [CND-007](../CND-007/README.md) and [CND-008](../CND-008/README.md). No participant data, deployment, policy efficacy or priority claim. CND-002 and CND-003 remain proposed.

## 1. Question

Can an institution protect the opportunity to live, rest, create, contemplate, relate to others or experience nature without demanding proof of the worth of those activities? The purpose is not to certify which purposes are intrinsic, compel contemplative practice, or prohibit voluntary evaluation or economic activity. People may choose instrumental and noninstrumental activities, or decline to explain their motivations. Material access, physical safety, lawful conduct, accessibility, consent and ecological limits remain binding.

A forest, friendship or life need not be justified by an output metric. Yet choices concerning limited resources still require legitimate rules. Distinguish evaluating a request's feasibility and effects on others from evaluating the worth of the requesting person's private reason. This report addresses only contexts where the latter is unnecessary. Do not apply the equal-claim lottery to medical triage, needs-based housing, disability accommodations, restricted grants or any setting where claims, urgency or public functions differ. Do not disguise relevant needs as illegitimate private information. The motivating philosophical account of consciousness is not a premise of the computation.

## 2. Prior art and bounded contribution

Scoped review of abstracts, bibliographic pages and accessible policy text, December 13, 2026:

- Elizabeth Anderson, [Value in Ethics and Economics](https://books.google.com/books/about/Value_in_Ethics_and_Economics.html?id=1oBpfbE2c5IC) (1993; 1995 paperback listing), argues for plural modes of valuation and examines the appropriate limits of market reasoning.
- Baron and Spranca (1997), [Protected Values](https://doi.org/10.1006/obhd.1997.2690), investigates values resistant to tradeoffs. Such resistance does not prove resources are unlimited or all tradeoffs avoidable.
- [Why nature matters: A systematic review of intrinsic, instrumental, and relational values](https://academic.oup.com/bioscience/article/74/1/25/7499505) (2024), and the [IPBES values assessment navigator](https://ibok.ipbes.net/en/report?chapter=http%3A%2F%2Fontology.ipbes.net%2Freport%2Fch%2FVA22ch2&report=http%3A%2F%2Fontology.ipbes.net%2Freport%2FVA22&subchapter=http%3A%2F%2Fontology.ipbes.net%2Freport%2Fsch%2FVA22-2.2.3.2) distinguish intrinsic, relational and instrumental values. Our human request audit is not an ecological valuation method.
- [Crowding-Out Effects of Laws, Policies and Incentives on Compliant Behaviour](https://www.cambridge.org/core/books/cambridge-handbook-of-compliance/crowdingout-effects-of-laws-policies-and-incentives-on-compliant-behaviour/1B0F89ABA40ABDC7C4660190EA3505D8) (2021), reviews potential displacement of intrinsic motivations and notes limited empirical evidence. This is a plausible risk, not a universal claim about all measurement or incentives.
- Nissenbaum (2004), [Privacy as Contextual Integrity](https://digitalcommons.law.uw.edu/wlr/vol79/iss1/10/), explains privacy through appropriateness and contextual information-flow norms; [European Commission data-protection principles](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en) describe data minimisation. Do not claim a new privacy principle or legal compliance.
- American Library Association [meeting room guidance](https://www.ala.org/advocacy/intfreedom/meetingroomsqa) and Wisconsin DPI [May 2026 policy guidance](https://content.govdelivery.com/accounts/WIDPI/bulletins/4167988) establish a close applied precedent for viewpoint-neutral access subject to lawful time, manner, place and eligibility conditions. They do not require that all facilities be available for every purpose; the ALA explicitly lists purpose of use as a possible policy item. This is a jurisdiction-specific precedent, not a claim that the proposed intake is legally required.
- Kusner, Loftus, Russell and Silva (2017), [Counterfactual Fairness](https://proceedings.neurips.cc/paper/2017/hash/a486cd07e4ac3d270571622f4f316ec5-Abstract.html), develops causal counterfactual fairness. Our direct label perturbation does not instantiate their causal model and cannot establish absence of indirect proxies.
- O'Neill, Clarkson and Chong (2006), [Information-Flow Security for Interactive Programs](https://ecommons.cornell.edu/entities/publication/06e531d4-d2bf-408d-9da1-cde89f57bcd8), establishes probabilistic noninterference as an information-flow property. The proposed joint distribution invariance is a finite specialization, not new mathematics. Their work also motivates auditing complete observable traces rather than isolated outputs.
- Lazenby (2014), [Broome on Fairness and Lotteries](https://doi.org/10.1017/S0953820814000107), examines and challenges the tradeoff between equal chances and fairness of outcomes. Equal probabilities alone do not settle distributive justice.
- Zhang (2019), [Efficient and fair assignment mechanisms are strongly group manipulable](https://doi.org/10.1016/j.jet.2018.12.005), establishes limitations of assignment mechanisms under multiple desiderata. No general strategyproofness claim follows from our label-invariance test.

Candidate incremental contribution: combine the established concepts into a small practical audit for allocating a nonessential shared resource, with independently justified admissible inputs, equal-claim fairness, protection against disclosure penalties, complete joint allocation invariance, fixed-randomness replay when appropriate, and avoidance of unnecessary intake. CND-006 already preserves actual joint participation opportunities rather than counts alone; this phase applies that concern to randomized allocation distributions and private purpose. No exhaustive literature search or original theorem is claimed. If existing privacy/fairness/booking audits already provide the same test, reuse them. Compare against such methods before claiming practical incremental value.

## 3. Formal audit

Hold legitimate request information x fixed (eligibility, safety, size, accessibility, timing, prior allocations and any justified priorities). Let p be a vector of private declared motivations, including withheld, that are stipulated irrelevant once x is fixed. Let u be independent random input and Y=A(x,p,u) the entire allocation, not merely one person's marginal receipt. Define:
- Marginal effect: maximum change in any individual's receipt probability across paired p,p' differing in one label.
- Joint effect: total variation TV(P_p,P_p') = 1/2 sum_y |P_p(y)-P_p'(y)|, where P is the law of Y at fixed x.
- Fixed-seed mismatch: probability of A(x,p,u) != A(x,p',u) under the same chosen coupling of randomness. This is a stronger code replay diagnostic, not intrinsically required for distributional invariance. A uniformly rotated secret seed may give identical distributions but different replay outcomes; if seed or transcript is revealed or committed, audit that joint observation too.
- Withholding penalty: maximum positive decrease in the changed person's marginal receipt probability when replacing one declared reason by withheld.
- Intake minimality: whether the mechanism needs the private label for any legitimate purpose. Check actual data flows, schemas, logs, access controls and retention independently, not only output invariance.
- Equal-claim benchmark: each eligible person receives the same probability at fixed equal claims and equal resource requests; check physical feasibility, and separately justify the allocation rule and accessibility. This is not a universal welfare metric.

The finite fixture has 24 equiprobable seeds. Integer count differences divided by 24 give probability effects; half of the sum of absolute joint count differences divided by 24 gives TV. In general a marginal event probability difference is bounded above by TV, and TV is bounded above by the mismatch probability for any coupling. These are standard probability inequalities. On the connected finite label grid, zero joint differences on all one-coordinate edges imply full distribution invariance across the grid by equality transitivity. This does not establish general causal fairness, proxy independence, interactive noninterference or behavioral effects. Actual legitimate inputs may correlate with private purpose or be manipulated; audit these definitions and their provenance.

## 4. Synthetic experiment

Four fictional eligible individuals A,B,C,D request two identical simultaneous-access permits for a general-use community space. They all have equal legitimate claims and permitted uses. Each person requests at most one permit. There are no differentiated needs, group booking constraints, actual users, activity observations, physical injuries, or real scarcity. The only changed input is a hypothetical label: productive, personal, withheld. The labels are not measures of actual value and should not be collected from real people for this test.

Seven illustrative rules:
- purposeFree: uniform allocation of two distinct permits via the first two of a uniform permutation. No purpose field required.
- fixedPriority: always allocate A and B, independent of purpose. Deliberately unfair under the stipulated equal-claim benchmark.
- meritRank: rank declared productive above all other labels, resolve ties by uniform permutation.
- disclosureGate: exclude withheld, draw up to two from those who disclose. May leave permits unused.
- correlation: if A declares productive, allocate AB or CD with equal probability; otherwise AC or BD with equal probability. Every individual has a 50% marginal receipt probability under all labels, but jointly winning pairs change. This is a deliberately artificial correlation counterexample, not a recommended mechanism or an allegation about any existing allocator.
- seedRotation: shift the permutation index by one when A declares productive. This preserves the uniform distribution for an independent hidden seed, but changes fixed-seed outcomes. It is a replay counterexample, not a proof of a privacy leak under an output-only threat model.
- optionalCollection: same allocation as purposeFree, but stipulated to collect an unnecessary optional reason field.

The simulation passes synthetic labels to every rule for auditability; the minimalIntake Boolean is an authored design assumption, not proof of a real system's privacy practices. No production intake, authentication, randomness service, proof of eligibility or access-control system is implemented.

Enumerate all 3^4 = 81 profiles, all 24 uniform permutation seeds, all seven rules. Compare adjacent profiles differing in exactly one label (324 undirected pairs per rule). Reference distributions are calculated independently using combinations of eligible people and uniform tie sets, not seed replay. Use exact integer counts. The main experiment checks 567 rule/profile distributions, 2,268 rule/edge comparisons, 13,608 seed outcomes overall.

## 5. Results

Maximum effects over the adjacent-profile comparisons:

| Rule | Marginal gap | Joint TV | Fixed-seed mismatch | Withholding penalty | Equal-claim marginals | Unnecessary intake assumed |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| purposeFree | 0 | 0 | 0 | 0 | pass | no |
| fixedPriority | 0 | 0 | 0 | 0 | fail | no |
| meritRank | 2/3 | 2/3 | 2/3 | 2/3 | fail | yes |
| disclosureGate | 1 | 1 | 1 | 1 | fail | yes |
| correlation | 0 | 1 | 1 | 0 | pass | yes |
| seedRotation | 0 | 0 | 1/2 | 0 | pass | yes |
| optionalCollection | 0 | 0 | 0 | 0 | pass | yes |

The disclosed-merit maximum is 2/3, not 1: the initial targeted test mistakenly expected a 100-point individual penalty; corrected the expectation to the exact value, independently confirmed by the combinatorial reference. For example, if A and B declare productive and C,D personal, A wins with certainty. If A withholds, B wins with certainty and A has probability 1/3 for the other permit. Under disclosureGate with only two disclosers, each wins with certainty; either can lose all chance by withholding.

The correlation example is the strongest structural distinction: across a change in A's label, the supports of the two joint distributions are disjoint even though every individual's receipt probability stays at 1/2. If the exact joint pair is observable, the outcome reveals whether A declared productive in this fictional rule. If only a person's marginal result is visible, that conclusion does not follow. For the community, the opportunity to enter together changes. This illustrates why marginal parity alone is insufficient when relationships or information leakage matter.

Purpose-free allocation satisfies all stipulated checks here, but does not solve priority-setting, fair allocation over repeated rounds, accessibility, collusion, identity abuse, actual privacy or resource adequacy. The fixedPriority counterexample proves label invariance alone does not ensure fair treatment. The seedRotation counterexample proves output distribution invariance does not establish fixed-seed invariance. OptionalCollection demonstrates why an output-only test cannot verify necessary collection. No evidence of a real psychological effect follows from the fixture.

## 6. Reproduction

From repository root:

```sh
node research/civilizational-nondependence/CND-009/purpose.mjs
```

[Executable source](purpose.mjs), [retained integer distributions](results.json). 3,411 passing assertions in the authoring JavaScript runtime (567 reference comparisons, 567 capacity checks, 2,268 probability bound checks, nine targeted/validation assertions). No native Node or CI execution was completed. Synthetic reference agreement tests this finite implementation, not empirical assumptions or real fairness. Retained JSON contains synthetic profiles only.

## 7. Practical implementation and next gate

A host-approved, nonessential shared-space sandbox could replace the purpose field with minimum operational inputs: number of people, requested time, accessibility requirements when relevant, and acceptance of safety rules. Only collect the specific information legitimately necessary, with accommodations and independent appeal. Do not expose private needs or booking histories. For tied legitimate claims, compare a transparent equal-chance or rotation mechanism against the existing rule; document tradeoffs and equity over repeated rounds. Some shared resources legitimately have a dedicated use, and a private motive may not be separable from a legitimate need. Do not override the host's lawful obligations, consent, public mission or accessibility safeguards.

Use synthetic requests to test paired label changes and full observable outcomes including rejection reasons, waiting times, fees, repeated access, logs and disclosed seed transcripts. Inspect intake and proxy channels separately. For actual user research, do not collect sensitive purpose labels merely to test whether they should not be collected; use synthetic fixtures and, only when necessary, appropriately reviewed voluntary surveys separated from service allocation. Reject a purpose-neutrality claim if nonessential labels influence access, if withholding is penalized, if group outcomes change through hidden correlations, if irrelevant fields are required, or if removing fields harms legitimate accommodations and access.

The philosophical implication is an institutional restraint: measure what must be measured for fair and safe provisioning, but do not make the value of a person's life an input to the allocation of ordinary opportunities. Protect unmeasured life rather than creating a new score for noninstrumental activity. This is an ethical and engineering proposal, not a measure of consciousness or proof that existence is intrinsically valuable.
