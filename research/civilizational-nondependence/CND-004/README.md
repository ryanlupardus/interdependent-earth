# CND-004 — Minimum necessary advancement

2026-12-13 | Computational illustration, not an empirical result, priority claim or policy recommendation. Builds on [CND-001](../README.md). CND-002 and CND-003 are proposed, not completed; this phase was advanced first to formalize a measurable distinction.

## Research question and prior-art boundary

What is the least *additional technical capability* needed to preserve adequate service across a declared future scenario set, if ordinary maintenance, replacement, expansion of existing techniques and institutional reorganization remain possible? Distinguish it from the amount of physical capacity, labor, resource use, GDP or financing required. Not every new piece of equipment is a new technical capability; define the frontier of existing techniques before an audit and do not silently change the classification.

Scoped prior-art check (publisher abstracts and bibliographic pages, December 13, 2026):
- De Lara, Martinet & Doyen (2015), [Satisficing versus optimality: criteria for sustainability](https://doi.org/10.1007/s11538-014-9944-8): viability is already a formal approach to maintaining constraints over time, including under uncertainty.
- Doyen & Martinet (2012), [Maximin, viability and sustainability](https://doi.org/10.1016/j.jedc.2012.03.004): establishes connections between maximin and viable economic trajectories.
- Abdin et al. (2022), [Optimizing generation expansion planning with operational uncertainty: a multistage adaptive robust approach](https://doi.org/10.1016/j.apenergy.2021.118032): directly relevant nonanticipative capacity planning; no novelty claim for robust optimization or the distinction between perfect foresight and implementable decisions.
- Thomä, Walther & Schiffer (2024), [Designing tractable piecewise affine policies for multi-stage adjustable robust optimization](https://doi.org/10.1007/s10107-023-02053-0): existing methods for adaptive policy construction.
- Corlet Walker, Druckman & Jackson (2024), [Growth dependency in the welfare state](https://doi.org/10.1016/j.ecolecon.2024.108159), and Büchs et al. (2026), [Growth dependence of welfare states](https://doi.org/10.1016/j.lanplh.2026.101491): structural drivers and reforms of economic growth dependence are established subjects.
- Internal [IP synthesis](../../interdependent-prosperity/SYNTHESIS.md): IP-025/026 already study compatible capacity bundles and marginal expansions; IP-013/031 examine resilience. Do not present those as novel.

The incremental research candidate is a paired-path *necessity frontier*: minimum additional innovation conditional on a feasible, explicitly classified menu, separate resource caps, preserved alternatives and access constraints. This is an application of known optimization methods, not a new theorem. The present review does not establish that an equivalent application is absent. Search technology lock-in, real options, flexible capacity, adaptive pathways, growth imperatives and technology substitution before making a priority claim.

## General formulation

Given initial state x, horizon H, uncertainty set W, budget vector B and a predeclared set of nonanticipative policies P, let a policy be feasible if each affected group's service meets its floor at each required time in every scenario, while each physical/financial resource cap and rights constraint is met. Let N(pi,w) count additional capability modules (or another explicitly justified within-domain unit). Define:

    M(x,H,B,W) = min over feasible pi in P [max over w in W N(pi,w)].

A zero value certifies an available no-additional-innovation policy within the stated model, not independence from current technology, energy, nature, labor or maintenance. An empty feasible set is a modeled infeasibility, not a statement that unlimited innovation would solve the problem. Unmodeled policies or missing evidence withhold any real-world claim. A positive value is conditional on the action menu, resource limits, horizon and counterfactual classification. Do not aggregate incompatible innovation units across sectors. A group-floor-only test may still conceal losses relative to the matched nonadoption path: apply CND-001's erosion check separately.

A relaxed clairvoyant problem may choose its preparation after seeing a future scenario. Its worst scenario-specific minimum is a lower bound for the implementable robust value when both use identical resources/menu and all scenario minima are feasible. The order of information matters. A freeze is N=0, not a ban on replacement or ordinary adaptation. Relaxing resource budgets or enlarging the admissible menu cannot increase the exact minimum when feasibility persists; enlarging the scenario set cannot decrease it. These are standard set-inclusion arguments, not mathematical discoveries.

For a genuinely paired institutional comparison, include initial asset acquisition, reserve preservation, training, ongoing labor, capital replacements and transition costs over the same horizon. An initial-state contrast alone does not establish induced dependence. A causal attribution requires defensible comparable histories.

## Executed fixture

Two service categories require five units each initially. At the next period, demand may remain [5,5], become [7,5], or [5,7]. An added joint-shock set includes [7,7]. All are fictional quantities, not observed demands. Dedicated installed capacity is [5,5]. Compare otherwise identical states with 0 vs 2 existing flexible slots. Treat routine maintenance of existing dedicated and reserve stock as already funded; incremental preparation tokens are not full lifecycle costs. The reserve can represent a maintained existing human or organizational technique, with willing, fairly compensated staffing assumed, not demonstrated.

Before learning which demand scenario happens, choose:
- Scale an existing dedicated technique by 0, 1 or 2 slots per category, at 3 tokens per slot. No new functionality.
- Add 0 or 1 hypothetical new capability module per category, each adding 2 slots at 3 tokens. Count one innovation per module. This assumes a cost advantage for the new technique, not an actual technology estimate.
- Restore up to two previously available flexible slots at incremental cost 4 for one or 7 for two; restoration is not a new technique. Already retained slots do not consume the incremental preparation budget in this fixture.

After demand is observed, allocate flexible capacity freely between categories. Within any one scenario, the sum of unmet dedicated demand must not exceed the shared reserve. No double-counting across simultaneous categories. Preparation cannot be changed after the scenario is revealed. Scenarios are mutually exclusive, not simultaneous days. There are no probabilities, lead-time calibration, stocks/depreciation, baseline group erosion tests or ecological limits. This is a single preparation/recourse decision, not a full dynamic civilization simulation or a CND-001 certificate.

Enumerate all bounded preparation choices, reject those above budget or inadequate in any scenario, minimize module count, then preparation cost. For each budget 0–14, both reserve states and both scenario sets, also evaluate the no-innovation restriction and the clairvoyant relaxation. Enumerated 60 budget-state-scenario rows. With reserve 0, 108 choices per robust solve; with reserve 2, 36. Record witnesses and counts.

| Scenario set | Initial reserve | Budget | Minimum modules | Witness explanation |
| --- | ---: | ---: | ---: | --- |
| Separate shocks | 0 | 5 | infeasible | No permitted preparation serves both possible shocks |
| Separate shocks | 0 | 6 | 2 | One new module in each category |
| Separate shocks | 0 | 7 | 0 | Restore two flexible slots |
| Separate shocks | 2 | 0 | 0 | Allocate retained flexible slots after demand is observed |
| Joint shock admitted | 0 | 7 | 2 | Shared two-slot reserve cannot cover four extra simultaneous units |
| Joint shock admitted | 0 | 12 | 0 | Scale existing dedicated techniques by two each |
| Joint shock admitted | 2 | 6 | 0 | Two further conventional dedicated slots plus existing reserve |

At budget six with reserve zero, a clairvoyant planner can scale just the category that will experience a shock using six tokens and need zero new modules; the implementable planner requires two. This is not evidence of a universal innovation premium: it is a consequence of the stipulated lead time, menu, relative costs and uncertainty set. Changing the two-slot restoration price from 7 to 6 eliminates the positive minimum at budget 6; raising it to 8 retains two required modules at budget 7.

Analytical check: for separate shocks, reserve 0 and budget 6, restoring one flexible slot costs 4 and leaves too little for any dedicated addition (minimum 3); restoring two costs 7. Without a reserve, each category needs two dedicated slots. Each existing-tech pair costs 6 or each new module costs 3. Two modules are the only budget-6 robust solution. At budget 7 restoring two slots covers either separate shock, but not the joint shock. This illustrates why independent tests of individual future contingencies may underestimate need when failures co-occur.

The result is not that labor is superior to technology, that human skills should be preserved regardless of cost, or that a mature civilization must cease all expansion. It is that different feasible action menus and past choices can make future invention optional or compulsory under the same declared constraints. Existing reserve is not free in a lifecycle comparison; compare its preservation cost with restoration and expansion rather than assuming its value is always positive.

## Reproduction and next gate

Run from repository root:
```sh
node research/civilizational-nondependence/CND-004/frontier.mjs
```
Compare with [retained JSON](results.json). 71 assertions passed in authoring JS, including exact counterexamples, monotonicity for 56 adjacent budget pairs, freeze equivalence, the clairvoyant bound, feasible witnesses, joint shocks and restoration-cost sensitivity. Native Node/CI run and independent implementation are pending. No empirical data or participants.

Next: construct a paired IP procurement fixture with actual service categories, simultaneous demand, resource vectors and paid labor, compare the earlier preservation cost of flexibility to the later expansion requirement, and include CND-001 rights/refusal and group-erosion tests. Report a Pareto frontier rather than a composite morality score. Reject a claimed practical contribution if existing methods already supply the same assessment, if a plausible omitted ordinary technique removes the positive requirement, if reserve is not jointly feasible, or if retention costs make the improvement disappear. Field inference requires observed demand, capacity, costs, independent review and voluntary authorization.

## Philosophical interpretation

The shadow of intelligence may expand while practical freedom contracts. This toy model separates discovery from a requirement to discover: it concerns a narrow technical necessity under physical/social constraints, not the intrinsic value of awareness. A distinct psychological study (CND-003) is needed for experienced meaning and novelty. Freedom to refrain from further innovation must never be confused with denying healthcare, accommodations or material security, and chosen interdependence remains valuable.
