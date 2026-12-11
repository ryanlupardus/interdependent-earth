# IP-003 — Results: voluntary gain sharing under uncertain procurement costs

Date 2026-12-08. **SYNTHETIC_TRANSFER_FEASIBILITY_DEMONSTRATED / EMPIRICAL_ADOPTION_UNTESTED**. Frozen protocol cbf2a4c4c395b26e40f5fbe1f71c08e1894c1a2a; exact IP-002 parent 735c9b51e2e215fe96315ebcae3afc9694432229. No real transaction, community data, consultation, or endorsement.

## Method and verification

All 320 retained IP-002 cases, 80 per regime, exact same nominal price benchmark assignments and buyer totals reproduced. 8 policies, 1,024 assignments per case (fallback treated as no offer), fixed seed 12082027. Two identical executions in JS tool runtime, 49,935 repeated runtime assertions per execution. No independent standalone Node run. Run node benchmark.cjs > replay.json in this directory, with adjacent IP-002 files intact. Four result files retain per-case allocations, shock draws, candidate counts and outcomes. Summary retains every policy aggregate. Protocol fixes thresholds and distributions before execution.

## Feasible nonempty offers out of 80 per regime

| Regime | Status quo nominal full | Status robust zero | Status robust half | Status robust full | Benchmark nominal full | Benchmark robust zero | Benchmark robust half | Benchmark robust full |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Efficient |80|80|80|80|67|80|74|42|
| Transfer risk |1|0|0|0|0|0|0|0|
| Expensive coordination |43|39|39|37|29|39|33|14|
| Incomplete evidence |80|80|80|80|58|73|44|11|
| Total |204|199|199|197|154|192|151|67|

Status quo means all buyers at least as well off as original arrangement; benchmark means each buyer retains their modeled savings under IP-002 optimized pooled-price assignment. Neither establishes actual outside options or acceptance. Full means compensation of original nominal incumbent margin lost for each switch; this is a hypothetical transfer target, not an entitlement. Half and zero are alternatives, not ethical rankings.

Of 320 synthetic cases, 197 permit robust full packages relative to status quo; 67 permit robust full packages relative to demanding pooled-price benchmark. 192 allow the latter benchmark under robust zero compensation; 151 under half. Cases with no qualifying offer are not counted as satisfying the benchmark.

## Downside results

Among nominal full offers (status: 204, benchmark: 154), respectively 46 and 81 experience an alternative supplier margin floor violation in the generated within-bound cost state. The original price baseline has 31/320 such violations. All robust packages preserve buyer and alternative supplier floors in generated within-bound states; this is a consequence of the assumed bounds and algebra, not evidence of real-world calibration. Robust full packages cover all simulated incumbent losses by construction.

Under double-width stress, 188/197 status robust full packages and 67/67 benchmark robust full packages breach at least one supplier floor. Robustness is conditional, not a blanket guarantee. Stress is deterministic, not a probability estimate.

In incomplete evidence, widening assumed cost bounds permits 80 status robust full and 11 benchmark robust full packages. Do not interpret this as safe to act on missing data: an evidence flag cannot establish the truth of a finite bound. Real unknown/unbounded data require abstention or additional evidence. The experiment uses assumed intervals even for missing evidence as explicitly declared.

## Conditional gains

Efficient regime status robust full offers average modeled actual surplus INR 2273.01, total buyer gain 917.25, new supplier margin 960.25, compensation 1296.11. Benchmark robust full offers (42 cases only) average actual surplus 2561.02, total buyer gain 1472.95, new supplier margin 677.26, compensation 1321.14. These conditional means are on selected samples, not paired estimates of policy superiority.

Transfer payments sum zero. Aggregate surplus does not increase just because compensation is paid. Incumbent losses are modeled as temporary foregone margins (40–100% of nominal); no claim that workers benefit proportionally. Transfer packages allocate slack equally among five buyers and active alternative suppliers, including buyers who retain incumbents; that allocation is illustrative, not independently fair, coalition stable, or incentive compatible. No strategic bidding, replacement demand model, tax, verification cost, supplier privacy design, or externalities. No actual negotiation.

## Implications

1. Begin with incremental efficiencies that are readily large enough to fund voluntary participation and operating expense; avoid redistributing a fixed pot as a substitute for productivity.
2. A demanding financial outside option constrains generous compensation. Show voluntary alternatives and meaningful trade-offs; no automatic charge or veto for incumbents. Prioritize support for affected workers through legitimate programs, not perpetual compensation of owners' historical margins.
3. Robust lower bounds require credible evidence. The severe stress failures motivate reserve/contingent-contract research, not a recommendation to transact or collect funds.
4. Do not ask participants to disclose private true costs to a central AI. Explore binding delivered-price quotes, optional confidential independent verification, data minimization and aggregate reporting. These cannot guarantee incentive compatibility.

## Next IP-004 gate

Study operational mechanisms using observable price and delivery commitments rather than assumed margins, repeated ordering and credible uncertainty ranges. Compare fixed contracts with capped contingency adjustments, independent verification costs, and simple cooperative surplus allocation. Use synthetic data first, test renegotiation/default, refusal, collusion and adverse selection. The key empirical next step is partner-led baseline procurement discovery, not further tuning artificial case distributions. No live payments or financial service. Review prior-art bibliography before academic/public use. No novelty claim.
