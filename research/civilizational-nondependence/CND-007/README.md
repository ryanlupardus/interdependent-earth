# CND-007 — Freedom to contribute without compulsory contribution

2026-12-13 | Conceptual synthesis and exact finite synthetic experiment. Builds on [CND-001](../README.md), [CND-005](../CND-005/README.md) and [CND-006](../CND-006/README.md). No field data, human participants, priority claim or authorization to deploy. CND-002 and CND-003 remain proposed.

## 1. Question and ethical boundary

Can an automated service preserve both adequate material access for people who decline to contribute and real, jointly feasible opportunities for people who wish to contribute? Freedom from economic necessity is not identical to freedom to participate in a practice. Neither implies the other. The aim is not to preserve employment at all costs, require participation, manufacture busywork, or make material security conditional on social usefulness. People may choose rest, solitude, relationships, leisure, paid work, assistive technology or other activities. Recipients also retain the right to decline particular providers or forms of contact. Paid professional duties, ordinary contractual obligations, legitimate safety qualifications, collective consent and fair treatment of workers are not removed by this proposal.

CND-006 evaluates preservation of feasible activity bundles but does not distinguish a human's real production role from ceremonial attendance, or the capacity to honor withdrawal after accepting that role. CND-007 isolates those conditions in a tiny service allocation model. It does not infer that actual task execution is sufficient for experienced meaning, or that producing outputs is a requirement for a meaningful life.

## 2. Prior art and limits on novelty

Scoped review of public abstracts and accessible text on December 13, 2026:

- [Labor automation for fair cooperation: Why and how machines should provide meaningful work for all](https://doi.org/10.1111/josp.12548) (online 2023). The explicit notion of technological contributive justice is particularly close. It distinguishes contribution and distribution, including when income is unconditional and socially necessary tasks remain. This priority rules out claiming the general philosophy as new. Full publisher text did not resolve in the browsing tool; use the accessible indexed excerpt only.
- Danaher and Nyholm, [Automation, work and the achievement gap](https://doi.org/10.1007/s43681-020-00028-x) (2020), examines automation, achievement and meaningful work.
- Parmer, [Meaningful Work and Achievement in Increasingly Automated Workplaces](https://doi.org/10.1007/s10892-023-09434-9) (2023 online, 2024 volume), distinguishes achievements from open-ended practices and emphasizes creative control.
- Smids, Nyholm and Berkers, [Robots in the Workplace: a Threat to—or Opportunity for—Meaningful Work?](https://doi.org/10.1007/s13347-019-00377-4) (2019 online, 2020 volume), considers purpose, social relationships, skills, recognition and autonomy.
- Tausch et al., [Human–robot interaction: how worker influence in task allocation improves autonomy](https://doi.org/10.1080/00140139.2022.2025912) (2022), reports a laboratory study of 87 participants comparing allocation authority arrangements. [Related allocation-agent study](https://doi.org/10.1007/s10111-020-00656-7) examines task identity and perceived autonomy. [MIT study on shared decision-making authority](https://doi.org/10.1007/s10514-015-9457-9) reports that participants in its particular setting preferred ceding coordination authority to a robot. Do not assume humans always want control or participation.
- [Liable, but Not in Control? Ensuring Meaningful Human Agency in Automated Decision-Making Systems](https://doi.org/10.1002/poi3.198) (2019), addresses nominal human involvement and rubber-stamping. [Future Work and the Capability Approach](https://doi.org/10.1017/9781009600576.019) (2026), connects technological development to real opportunities for autonomy and participation.
- Fügener, Walzner and Gupta, [Roles of Artificial Intelligence in Collaboration with Humans: Automation, Augmentation, and the Future of Work](https://doi.org/10.1287/mnsc.2024.05684) (2025 online, 2026 volume), develops task allocation for humans, AI and human–AI teams. Standard assignment and matching are not novel mathematics.

The candidate incremental contribution is an audit joining (a) adequate access even when nobody accepts optional roles, (b) actual jointly feasible roles rather than participation counts, (c) safe withdrawal after commitment under a shared fallback-capacity constraint, and (d) paid effort and lifecycle resource limits. Contributive justice and human–robot autonomy are established fields; robust assignment, staffing, recourse and service continuity also have substantial prior art. An exhaustive review and a head-to-head comparison against relevant methods would be needed before claiming originality or practical advantage. Reuse established frameworks rather than rename them.

## 3. Formal distinction

Let R be a fixed set of mutually acceptable candidate contribution requests, with participants free to decline and beneficiaries free to refuse a proposed provider. A bundle S subset R is initially feasible when an admissible allocation of tasks to humans and automated providers serves all required recipients, respects qualification and capacity, and fits the resource caps. Require a witness specifying actual task execution, not simply an attendance flag. An actual human execution route can produce an identical service outcome to an automated route. The human need not be indispensable to be an actual contributor.

Let F be the family of initially feasible bundles. Let Q be those bundles with a feasible and properly resourced recourse policy for every declared withdrawal contingency after acceptance, plus documented unconditional material access and refusal rights. Require that the empty bundle is adequately served independently. If these prerequisites fail, report failure rather than label an empty protected family as success. Do not claim a specific participant's ability to withdraw without risk from a nominal button or entitlement.

The fixture uses pre-reserved interchangeable automated capacity, with a separate late-reassignment limit. More general systems require a nonanticipative multistage plan with skill eligibility, communication delays, variable quality, recipients' consent, safety, and recovery. Reserve cannot be double counted across simultaneous withdrawals; assess actual resource use and the burden on other workers. Do not treat human labor as an unlimited fallback. An actual production route is only a necessary condition for the narrow structural audit, not a measure of meaningfulness, creative authority, causal credit, or noninstrumental experience.

Preservation of a baseline protected option family may be assessed by inclusion, as in CND-006, but choices of identity and acceptable substitutes belong to affected people. A loss may be justified by independently evaluated benefits or freely chosen changes. No scalar score of people or social worth.

## 4. Fictional service experiment

Three identical required service jobs must be completed in one evaluation window. Three fictional participants each request at most one paid task. Each job is assigned exactly once, to an eligible opted-in person or to the automated provider. A candidate human route has stipulated equal quality and recipient permission; no empirical evidence. Each eligible human executes a whole service job in the witness; ceremonial activity has no execution edge. All actors are hypothetical. No actual essential-service disruption is authorized.

The fixed automated capacity K costs K units whether used or unused, including availability for fallback; each accepted human role costs two additional units, reserved even if the contributor later withdraws. This is a toy full-window cost, not a real lifecycle estimate. A separate limit L on the number of late replacements models switching constraints. With k accepted roles, initial automated demand is 3-k; after w withdrawals, automated demand is 3-k+w, and w must not exceed L. Every withdrawal subset is tested, including everyone withdrawing together. No replacements or unpaid workers are assumed beyond the declared automated reserve. The empty request must be feasible at the same budget, and a supplied rights flag must indicate unconditional access; rights cannot be inferred from numerical service capacity. This flag is an assumed condition, not a legal or operational audit.

The offered roles are represented by bit masks (people 0/1/2, jobs 0/1/2). Eligibility masks are substantive role routes, separate from advertised roles. Each row tests all eight possible subsets of people. With initial eligibility fixed per design, each accepted subset needs a distinct-job assignment. In a real setting specific desired jobs and alternative permissions must be declared and tracked; this fixture tests which people can contribute to at least one eligible job, not whether every individual preferred task survives.

| Architecture | Automated capacity | Late replacements | Eligibility masks | Advertised people | Budget | Unconditional rights flag |
| --- | ---: | ---: | --- | ---: | ---: | --- |
| closed | 3 | 3 | 0,0,0 | 0 | 9 | true |
| ceremonial | 3 | 3 | 0,0,0 | 3 | 9 | true |
| compulsory | 2 | 2 | 1,2,4 | 3 | 9 | true |
| bottleneck | 3 | 3 | 1,1,1 | 3 | 9 | true |
| fragile | 3 | 1 | 1,2,4 | 3 | 9 | true |
| budgetLimited | 3 | 3 | 1,2,4 | 3 | 5 | true |
| open | 3 | 3 | 1,2,4 | 3 | 9 | true |
| gated | 3 | 3 | 1,2,4 | 3 | 9 | false |

The compulsory case has a nominal rights flag but no adequate zero-contribution service; it fails unconditional access. The gated case has adequate zero-contribution physical capacity but lacks the stipulated rights condition. The fragile case can serve all three participants initially but cannot accommodate two or three late withdrawals; to promise safe withdrawal for every accepted role it must limit the jointly accepted bundle to one. The budgetLimited case also accepts only one, even though physical capacity and eligibility permit three. Distinguish bottlenecks in task availability, money and late recourse.

## 5. Executed results

Counts include the empty bundle where feasible and protected.

| Architecture | Unconditional access | Initially feasible bundles | Protected bundles | Individually protected people | Maximum jointly protected contributors |
| --- | --- | ---: | ---: | ---: | ---: |
| closed | yes | 1 | 1 | 0 | 0 |
| ceremonial | yes | 1 | 1 | 0 | 0 |
| compulsory | no | 7 | 0 | 0 | undefined |
| bottleneck | yes | 4 | 4 | 3 | 1 |
| fragile | yes | 8 | 4 | 3 | 1 |
| budgetLimited | yes | 4 | 4 | 3 | 1 |
| open | yes | 8 | 8 | 3 | 3 |
| gated | no | 8 | 0 | 0 | undefined |

The open architecture preserves both dimensions in this finite model at its stipulated resource caps. It does not dominate on cost; the empty plan costs three units, and the plan with all three contributors costs nine, versus three units in the machine-only closed design. These are stipulated costs at a particular accepted bundle, not calibrated welfare gains. Contributive choice is an opportunity with a resource cost, not evidence of an optimal architecture or a reason to fund unlimited optional positions.

The bottleneck is a simple matching counterexample: every person individually has a real role but the three share one job. The fragile design establishes a separate counterexample: all bundles can initially execute yet only four preserve all declared withdrawal options. A single number of advertised positions or eligible people cannot distinguish those designs. The protected option family under this fixture is downward closed: a smaller subset can reuse the corresponding assignments, has no higher cost or withdrawal count and has adequate no-contribution capacity already reserved. This relies on substitutability, fixed costs and no minimum team size, and need not hold for real collaborative roles.

## 6. Reproduction

Run from repository root:

```sh
node research/civilizational-nondependence/CND-007/contribution.mjs
```

[Source](contribution.mjs) and [retained results](results.json). The authoring JavaScript runtime executed 13,329 passing assertions: nine targeted or validation checks, 4,104 reference comparisons, 4,096 downward-closure checks and 5,120 monotonicity comparisons. Eight named fixtures plus 4,096 grid configurations were compared with a separately structured Cartesian enumeration of every possible task assignment to machine or human, explicitly checking withdrawal subsets. The grid holds automated capacity at three and rights/advertisement fixed, enumerating all 8^3 eligibility matrices, four late replacement limits and two budgets. Reference agreement tests implementation correctness within the fixture, not assumptions, human behavior or empirical welfare. Native Node.js execution and repository CI remain pending. No real data or participants.

## 7. Next empirical and engineering gate

Do not develop a mandatory contribution platform. First compare an existing optional, nonessential service with an automation-only path and a genuine human-optional path. Use consented, host-approved evidence on skill needs, safety, service quality, staffing, compensation, capacity, late withdrawal, recipient choice, and costs. Include ability to decline participation without losing unrelated material access. Test that the apparent offer does not require uncompensated labor, displace unwilling workers, undermine existing practices, or conceal failure behind ceremonial tasks. Examine multiple simultaneously requested roles, and use only safe tabletop exercises or nonessential sandbox simulations for withdrawal, rather than deliberately interrupting real services.

Keep worker-defined experience of autonomy, purpose, relationships and meaningfulness separate from physical assignments. Pay for real production labor fairly; legitimate wage differences for work performed are not the same as making essential access conditional on work. Preserve human choice to delegate, and never interpret opting out as a deficiency. Do not enforce perpetual productivity or treat the number of contributed tasks as a moral ranking. If existing contributive justice, task-allocation and resilience tools give the same actionable audit, integrate them without a novelty claim. Reject any claim of improvement when the roles are merely ceremonial, choices cannot coexist within the declared resources, or withdrawal is penalized or exports burdens.

The philosophical motivation is the freedom to engage in life without having to demonstrate utility. This does not equate consciousness with work, achievement or measured output. The institution can protect the conditions for contribution and noncontribution; it cannot manufacture or certify the meaning of a person's experience.
