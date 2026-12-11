# IP-010 — Automation time/cash feasibility frontier

2026-12-08. **ANALYTICAL_AUTOMATION_DIVIDEND_BOUNDARY_DEMONSTRATED / REAL_PRODUCTIVITY_AND_DISTRIBUTION_UNTESTED**. Exact IP-009 parent cd49771b2288aa30d2a29aa700b71e0f8f906cc6. Protocol frozen at d5241405e18e072ee0e2d8296b119fc3ad8ca05d before numerical execution; public-source discovery preceded protocol. No real business, wage change, worker involvement, AI deployment or transaction.

## Method

One synthetic service enterprise: 20 workers, 160 hours per worker/month, 1000 equivalent units, price INR 600, payroll INR 400k, fixed nonlabor INR 20k and variable INR 80/unit. Baseline surplus INR 100k before unmodeled taxes/debt/capital obligations, cash settlement assumed within period. Adopt AI only in hypothetical scenarios, retain payroll/employment and at least 1000 equivalent units, no additional overtime. Task eligibility f, gross task time change g (positive = saved), extra review burden b of baseline total time, fixed recurring AI cost A, exogenous demand cap D, price discount. Compare exact integer feasible outputs with cash floor INR 100k or illustrative lower floor 50k. Time available for release is technical capacity, not automatically changed working schedules. Output equal quality assumed, not verified. Fixed cost assumption for AI may fail at higher usage. No counterfactual labor/price elasticity, service congestion, fixed nonlabor savings, capex, ownership return, startup cash, partial layoffs or wage changes. No welfare or environmental estimate.

For price p and time per equivalent unit h, S(q)=(p-80)*q-400000-20000-A. Required output minimum = max(1000,ceil((400000+20000+A+K)/(p-80))); maximum = min(D,floor(3200/h)); with nonempty interval, low endpoint maximizes technical time release and high endpoint maximizes cash surplus. Compare no AI at same price/demand. Baseline price discount is a scenario, not a predicted response; no market clearing model. Distinguish revenue, operating surplus, actual cash balances and retained distributable surplus. Time is not counted as cash. No claim that employees always prefer any allocation.

## Reproducibility
Run node benchmark.cjs > replay.json. Two identical executions in available JS tool runtime with 13,096 repeated assertions per run; each analytical feasible interval was independently checked by enumerating allowed integer outputs. Read back exact committed source and all 648 retained rows at d1fc4277df1bfa7a8c5122b362485cd3a978d267; reran source and matched summary and every row exactly. Source blob e8807aab8aa6fe354c9c3ad3af96447d8de4ab3b. Summary blob 6f0e1053f4d798e0f572531f2e2f3cd1c3861948. Six result chunks of 108 rows. No standalone Node process or independent reviewer. Assertions test internal arithmetic, not empirical validity.

## Main grid (648 evenly enumerated cases, not probabilities)

| Gross eligible-task time saving | Cases | Strict floor + positive time release | Lower floor + positive time release |
|---|---:|---:|---:|
|-19%|162|0|0|
|0%|162|0|0|
|13.04%|162|16|85|
|40%|162|56|122|
|Total|648|72|207|

All feasible AI cases in this grid release positive required-time capacity; 351 strict failures have insufficient time capacity for 1000 units, 225 fail cash floor after time/demand constraints. Of 216 cases each with no, 5% and 10% customer price cut, strict feasibility 44, 18, 10. For demand caps 1000, 1100, 1300, strict feasibility 0, 27, 45. For AI costs INR 5k,20k,50k, strict feasibility 34,24,14. No fixed-output case preserves original surplus because salaries and other cost structure fixed, fees positive and price no higher. No-AI same-context strict feasible in 216 cases (undiscounted), zero time release; 28 AI cases newly make strict floor feasible at lower price, while 172 cases feasible without AI lose strict feasibility when adopting AI. No-AI is not a universal optimal policy; context assumed and other options not modeled. Do not interpret grid fraction as an adoption rate or compare as randomized outcomes. A cash floor and output floor are scenario rules, not ethical or solvency standards.

## Central example

f=50%, g=40%, b=5% baseline time, giving net time saving 15%; AI fee INR 20k, demand cap 1100, price unchanged INR 600. Equal quality and flexible scheduling assumed. Baseline 1000 units / 3200 hours / INR 100k monthly surplus. At unchanged output 2720 required hours, 480 potential time release, surplus INR 80k. Strict floor requires q>=1039; max q=1100. At 1039 units, required 2826.08 hours, potential release 373.92 hours total, 18.696 hours per worker/month if evenly schedulable, surplus INR 100,280. This is 11.685% fewer hours, or 4487.04 total potential hours across 12 identical months. At 1100 units, required 2992 hours, release 208, surplus INR 132k. Lower floor 50k permits q=1000 in central scenario. All salaries stay INR 20k per person; no actual schedule/pay changes. Output increase and demand are hypothetical, not actual sale or receipt. The 1039-unit endpoint is only an exact result under specified assumptions.

## Stress results

| Scenario | Strict feasible? | Max potential release at strict floor | Comment |
|---|---|---:|---|
|Central|yes|373.92 h|1039 units|
|5% lower price, same demand cap|no|n/a|min 1103 > cap 1100; max achievable surplus 99k; lower floor permits output 1000, release 480 h, surplus 50k|
|Demand cap 900|no|n/a|both AI and no-AI fail output floor; not an AI-caused failure|
|Double fee to 40k|yes|270.56 h|1077 units; surplus 100040|
|Additional 10 percentage points review burden|yes|41.44 h|1039 units; net per-unit time saving 5%; maximum output 1052|
|Combined demand/fee/review stress|no|n/a|demand insufficient|

These are scenario diagnostics, not risk probabilities or validated stress magnitudes. Extra review nearly removes time benefit. Losing demand cannot be solved merely by improving production capacity. Under unchanged pay, time gained and money saved are different resources. No assumption that AI releases all labor, generates a distributable dividend, or supplies physical resources.

## Implications and decision

Measure actual workflow need, quality, total human time and expenses before assuming gains; maintain human control and agreed pay/benefits in feasibility study. Present time, income, access and reinvestment options under independent financial and worker governance. Compare existing tools and ordinary process improvement; cloud access or shared support may be preferable to hardware ownership. No new AI infrastructure or capital program justified by these calculations. Public IndiaAI infrastructure and FTCI's existing platform illustrate related institutional capacity, not eligibility or participation. Worker ownership is not sufficient to guarantee prosperity or include nonworkers. See AUTOMATION-FRAMEWORK.md for safeguards and field pathway.

Limits: researcher's selected synthetic grid, costs, wage level, demand, fees, scope, constant salaries, uniform workers, price and quality assumptions; literature anchors not a calibrated range. No empirical, regulatory, security, legal, local demand, employment or community endorsement qualification. Exact source replay is internal verification. No actual funding, technology adoption or people affected. Next substantive gate: IP-009 community-led partner discovery, or, for further analytical work, study actual physical service affordability and supply constraints using defensible public evidence, not more synthetic productivity scoring.
