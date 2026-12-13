# VITA-003 — Institutions that become optional
2026-12-13 | SYNTHETIC_EXPLORATORY | No actual withdrawal, community intervention, finance, token or partnership.

## Scope and prior art
Extend [VITA-002](../VITA-002/README.md) from protected financial reserves to sustainable service alternatives. [IP-017](../../interdependent-prosperity/IP-017/RESULT.md) already proposes vendor replacement, portability and independent acceptance. [IP-025](../../interdependent-prosperity/IP-025/RESULT.md) already identifies shared capacity bottlenecks. IP-030 addresses reserve pooling, IP-031 sequential service recovery. Do not claim novelty for exit planning, resilience, backup provisioning, capacity optimization or these basic inequalities. The narrow new application is pricing and testing collective provider-exit options rather than incentivizing withdrawal or treating observed low provider use as evidence of autonomy.

Public-source discovery, 2026-12-13 (bounded, not a systematic novelty review):
- Sondaal et al., Sustainability of community-based women's groups, Community Development Journal 54(4), 2019, [doi:10.1093/cdj/bsy017](https://doi.org/10.1093/cdj/bsy017). Survey of 239 groups 12–17 months after NGO withdrawal; approximately 80% still active; local importance, learning and leadership mattered. Not a causal estimate of benefits of ending support.
- Sustaining community self-help groups beyond donor support, BMJ Open 16(1), 2026, [article e110417](https://bmjopen.bmj.com/content/16/1/e110417). Qualitative study of five rural Indian SHGs and 40 informants, more than two years after funding ended. Three active, one partly functional, one stopped. Highlights governance, local leadership and support. Not a representative national estimate or evidence concerning Tibetan communities.
- Miller et al., External support programs to improve rural drinking water service sustainability: a systematic review, Science of the Total Environment 670, 2019, 717–731, [doi:10.1016/j.scitotenv.2019.03.069](https://doi.org/10.1016/j.scitotenv.2019.03.069). 218 publications reviewed; few quantitative evaluations, positive associations with multiple service sustainability outcomes. Do not infer causality or justify removing necessary support.
- Exit strategies for health interventions in low- and middle-income countries: a systematic review, BMC Global and Public Health, 2025, [doi:10.1186/s44263-025-00182-6](https://doi.org/10.1186/s44263-025-00182-6). Identifies recurring components including stable resources, local leadership, capacity, flexible timing and monitoring.
The objective is freedom to replace an institution while preserving benefits, not ending useful support. The economics of cooperative exit in a real community remain unqualified.

## Experiment and replay
Run `node benchmark.js` (standard JavaScript, no dependencies). Experiment executed twice in the JS tool runtime with identical serialized output; Node CLI and repository CI not executed. Retained output includes all gate/budget selected designs and their full stress rows, not all enumerated configurations. 6125 capacity configurations, 85750 dispatch evaluations and 36750 formula comparisons per main execution; these are overlapping synthetic cases, not independent observations. Assertions check service conservation, capacity, exact gate formula agreement, budget restrictions and impossibility of a combined loss. Formula comparison is an alternative calculation by same author, not independent replication.

Three fictional sites, each requiring 4 homogeneous service batches per week. Incumbent can serve any site not disconnected and has sufficient capacity. Local capacity l_i ranges from 0 to 4 and can only serve its own site; two alternative shared providers p_1,p_2 each offer 0–6 batches of capacity, accessible to any disconnected site. These providers are assumed operationally independent except for specified common failure. No transfer delay, service heterogeneity or queue. All claims refer to declared capacity, not evidence of genuine operational independence.

Fixed weekly readiness cost: 2 units per local slot, 1 per backup slot, incurred even if the slot fails. Fixed paid coordination work: 1 quarter-hour per contracted slot. Variable costs: incumbent 2, local 3, peer 4 per completed batch. Variable paid work: incumbent 4, local 5, peer 6 quarter-hours per batch. Cost units arbitrary (not actual wages or USD), labor reported separately, including both central and alternative providers; work is paid by assumption, no volunteer burden modeled. Standby and dispatch costs stipulated; no one-time training cost apart from assumed amortization within standby cost, no depreciation, reserves, financing, time discounting or verified operating quotes. No personal data. Inputs and policy chosen by assistant, no preregistration.

Dispatch: lowest variable cost first: available incumbent at connected sites, then each disconnected site's available local capacity, then remaining gaps covered by accessible pooled peer capacity. All service batches identical, no unmet-work allocation when capacity is insufficient. Dispatch cost for incomplete service is not comparable to full service cost. Normal operation uses incumbent for all 12 batches in every design because of lower variable cost; this is a stipulated ordering, not evidence about actual preferences. Optimization minimizes normal total cost, then worst cost across gate scenarios, then normal paid labor, then worst paid labor, then lexicographic capacity vector. A minimum may be tied. Gates require all batches served in each included scenario. Optional stress cost ceilings apply to every scenario included in gate. No actual budget committed. No test of long-run replacement economics, actual willingness, consent, legal control, quality or worker compensation.

## Exact gate conditions
Let d=4, n=3, L=sum(l_i), B=p_1+p_2, M=max(l_i), m=min(l_i), D=12. Each site's local service can supply at most d. For a scenario, let E be disconnected sites; reduce local capacity to zero at any failed local site, and omit failed peer providers. Remaining service gap G=sum over E of (d - available local capacity). Full service is feasible iff G <= available shared peer capacity. Greedy dispatch is cost minimizing because local service cannot cover any other site and its unit cost is lower than peer service.

| Gate | Required capacity condition |
|---|---|
| Routine | True (incumbent adequate by assumption) |
| Isolated exit of each site, separately | B >= d-m |
| Full incumbent exit, all sites together | B >= D-L |
| Full exit plus any single local or single peer failure | B >= D-L+M and min(p_1,p_2) >= D-L |
| Single-fault gate plus common loss of both peer providers, separately | L=D and B>=d |
| Full exit plus common loss of both peers and one local site together | Impossible in this architecture |

The last gate cannot pass even at unlimited budget: the affected site has no remaining eligible provider. This is a structural exclusion, not a claim that such a combined outage occurs. The common-peer gate does not cover a simultaneous local failure. Formula equivalences follow from the residual gaps. These are elementary capacity accounting, not novel mathematics.

## Minimum cost designs (no imposed worst-cost cap)
| Gate | Local slots | Peer slots | Routine cost | Worst gate cost | Routine paid hours | Full exit unserved | Common-peer loss unserved |
|---|---|---|---:|---:|---:|---:|---:|
| routine | 0,0,0 | 0,0 | 24 | 24 | 12 | 12 | 12 |
| isolated | 0,0,0 | 0,4 | 28 | 36 | 13 | 8 | 12 |
| full | 0,0,0 | 6,6 | 36 | 60 | 15 | 0 | 12 |
| single_fault | 3,3,3 | 3,3 | 48 | 66 | 15.75 | 0 | 3 |
| common_peer | 4,4,4 | 0,4 | 52 | 68 | 16 | 0 | 0 |
| combined | infeasible | — | — | — | — | — | — |

Every isolated test passes for the cheapest isolated design, but the same four backup slots cover only four out of 12 batches on simultaneous exit. The cheapest full exit design passes only by relying on two shared providers with no local capacity. It serves zero of 12 on common-peer failure. Under single-fault qualification, cheapest local vector is [3,3,3], peer vector [3,3]; common-peer outage leaves 3 batches unserved. At a weekly maximum scenario cost of 60, neither the single-fault gate nor the stronger common-peer gate has any feasible design. Both are feasible at 70. Full cost and gate/budget sensitivity table is retained in results.json.

## Optional use vs compulsory non-use
For the same single-fault-qualified design, voluntary use of incumbent during normal availability costs 48 total units and 15.75 paid hours (including standby). Forcing all sites to use alternatives in a normal week costs 63 units and 19.5 paid hours, providing the same 12 services. The latter uses 15 more cost units and 3.75 more total paid hours. Thus 100% incumbent usage in a normal week can coexist with independently tested substitute capacity; reducing normal usage is not a valid proxy for freedom to exit. Conversely, the cheapest centralized design also uses 100% incumbent service, but loses all 12 batches without it. Capability and chosen use must be separately reported. This comparison follows from assumed relative prices and paid labor times, not a general claim that incumbents are more efficient.

## Practical application and research gate
Use the existing host-first IP-017 protocol rather than inventing a new provider-exit procedure. For a voluntary, low-risk pilot in noncritical commons administration (e.g. equipment booking or ordinary repair scheduling), require a host-approved service list and maximum acceptable cost, workload and disruption; demonstrate data export/restore, human rights to substitute providers, paid trained staff and independently evidenced fallback capacities. Use tabletop or shadow-mode simultaneous provider-loss exercises, never intentionally withdraw essential services. Assess common dependencies (funding, cloud, identity, payment, data, legal control, personnel, transport). Count service quality, wages and workload for all providers, accessibility, actual demand, price and affordability, and community choice, not just number of bookings. Reserve funding and tested recovery duration separately; modeled cost ceilings are not evidence of liquidity. No central usage target, forced graduation, monetary incentive or claim of spiritual benefit. Independent reviewer and host approval required before any live test. If better existing support mechanisms are available, reuse them. No evidence that a new currency adds value here.

Decision: retain transparent synthetic counterexample and test specification; do not claim novel theorem or real economic outcome. Next qualify actual noncritical host-defined workflow, not more arbitrary simulations, unless a specific unaddressed mathematical or engineering gap emerges. No real world partner or permission yet established.
