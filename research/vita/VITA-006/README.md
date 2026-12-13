# VITA-006 — Financing freedom without claiming it
2026-12-13 | SYNTHETIC_ACCOUNTING_FRONTIER / CURRENCY_ADDED_VALUE_UNESTABLISHED. No issuance, solicitation, financial service, legal opinion, participant or partner.

## Scope
Return to the original VITA proposal of a capped, potentially appreciating monetary instrument linked to collective abundance. [VITA-001](../VITA-001/README.md) and [VITA-002](../VITA-002/README.md) model ordinary-money revolving funds; [VITA-005](../VITA-005/README.md) distinguishes rewards, access and money. This phase isolates a missing balance-sheet constraint: reserve liquidity cannot also be counted as immediately deployable project capital. Reuse the [research canon](../../../RESEARCH_CANON.md), IP-008 lifecycle, IP-010 automation dividend and IP-017 institutional gates. No novel finance theorem claimed.

## Bounded external comparison
Public HTML pages checked 2026-12-13:
- Co-operatives UK, [Community shares definition](https://www.uk.coop/resources/community-shares-handbook/1-share-capital/13-what-are-community-shares-cs) and [withdrawable shares](https://www.uk.coop/resources/community-shares-handbook/2-society-legislation/22-share-capital-societies/221-cs), updated 23 February 2024. UK-specific nontransferable capital with withdrawal subject to rules, often suspendable, and asset lock. [Capital-at-risk explanation](https://www.uk.coop/resources/community-shares-handbook/1-share-capital/11-community-shares-cs) and [liquidity management](https://www.uk.coop/resources/community-shares-handbook/2-society-legislation/23-liquidity-withdrawable-shares-cs) describe withdrawal constraints and need for prudent cash reserves. Not an applicable legal structure for every jurisdiction, guaranteed return or deposit.
- Co-operatives UK, [Share interest and use of surplus](https://www.uk.coop/resources/community-shares-handbook/6-share-interest-and-use-profit-or-surplus-cs), updated 20 March 2025: community benefit expenditure, reserve and interest considerations already established.
- BIS, Michael S. Barr, [Brief remarks on stablecoins](https://www.bis.org/speeches/20260409-brief-remarks-stablecoins), April 2026: emphasizes liquid, high-quality reserve assets and reliable redemption under stress. Not a regulatory determination for VITA.
These sources establish substantial prior art. No systematic search or claim that the proposed combination is unprecedented.

## Model A — initial capital and immediate redemption
100 units issued at 10 illustrative dollars each, all at once; opening proceeds P=1000. An independent grant G may add genuinely unrestricted cash. R=P+G-K, where K is initial project spending. Spent project funds are entirely illiquid at the redemption date, not necessarily worthless. No project sale, credit line, new subscribers, reserve earnings, fees, other creditors or external bailout. After a stipulated percentage cash loss h, only floor(R*(100-h)/100) dollars remain accessible. N=100, D in {25,50,100} units requesting immediate redemption, promised floor f in {6,8,10} dollars per unit. All quantities rounded in whole dollars; model checks aggregate liquidity for a particular redemption fraction, not coverage for every holder when D<N. A full floor requires D=N. Redeemed units would be cancelled; subsequent circulation not modeled. A lower redemption floor does not guarantee return of full issue price. Grant is counted once, whether it finances risk buffer or infrastructure. No claim of legally enforceable segregation or risk-free reserves.

Required opening liquid cash is ceil(100*D*f/(100-h)). Maximum nonnegative K equals P+G minus required cash if that difference is nonnegative, else no feasible partition. This follows directly from liquidity accounting. At full par redemption with no grant or loss, no initial proceeds can be invested; with loss even zero investment may fail. A reliable external liquidity source, maturity restriction or asset sale changes the model and must be separately funded or demonstrated.

| Grant | Floor | Reserve loss | Maximum project budget at full redemption |
|---:|---:|---:|---:|
| 0 | 6 | 0% | 400 |
| 0 | 6 | 10% | 333 |
| 0 | 6 | 25% | 200 |
| 0 | 8 | 0% | 200 |
| 0 | 8 | 10% | 111 |
| 0 | 8 | 25% | infeasible |
| 0 | 10 | 0% | 0 |
| 0 | 10 | 10% | infeasible |
| 0 | 10 | 25% | infeasible |
| 200 | 6 | 0% | 600 |
| 200 | 6 | 10% | 533 |
| 200 | 6 | 25% | 400 |
| 200 | 8 | 0% | 400 |
| 200 | 8 | 10% | 311 |
| 200 | 8 | 25% | 133 |
| 200 | 10 | 0% | 200 |
| 200 | 10 | 10% | 88 |
| 200 | 10 | 25% | infeasible |
| 500 | 6 | 0% | 900 |
| 500 | 6 | 10% | 833 |
| 500 | 6 | 25% | 700 |
| 500 | 8 | 0% | 700 |
| 500 | 8 | 10% | 611 |
| 500 | 8 | 25% | 433 |
| 500 | 10 | 0% | 500 |
| 500 | 10 | 10% | 388 |
| 500 | 10 | 25% | 166 |

Examples: par floor 10, grant 200, no shock permits 200 project spending; 10% reserve loss reduces that to 88; 25% loss makes full redemption infeasible. With no grant and 6-dollar floor, up to 400 can fund a project absent shock, but the floor explicitly covers only 60% of the issue price. Market price or possible project recovery is not the promised cash floor.

## Model B — freedom-first surplus allocation
Separate one-year fixture, constant 100 outstanding units and opening reserve 1000. All project and reserve inputs are fictional and not linked to model A's initial allocation. After cash reserve loss L, a genuinely realized distributable surplus S is available (after fair wages, operations, taxes, replacement and other applicable commitments by assumption). Household cost savings are NOT fund income unless a lawful voluntary transfer actually occurs. A minimum 100-unit community benefit is required from S. The reserve may not be raided for community benefits or future appreciation, and shortfalls may not be charged to households. This is a proposed funding gate, not a guarantee of benefits or an enforceable seniority rule. For inflation i% and real redemption-floor growth g%, total target T=ceil(1000*(100+i)*(100+g)/10000). Required top-up A=max(0,T-(1000-L)). Both conditions are feasible iff S>=100+A. Inflation refers to assumed reference price index; no specific local basket or market price is modeled. No new units or redemptions during year. The target is an aspiration, not a guaranteed payout.

| Reserve loss | Realized surplus | Inflation | Real growth goal | Minimum surplus | Feasible |
|---:|---:|---:|---:|---:|---|
| 0 | 300 | 3% | 5% | 182 | yes |
| 100 | 300 | 3% | 5% | 282 | yes |
| 250 | 300 | 3% | 5% | 432 | no |

At loss 250 and surplus 300, after the community allocation only 200 can restore reserves, leaving 950. Even the original nominal 1000 floor is not restored; this is financial impairment, not acceptable deflation. Actual reserve obligations and creditor rights cannot be unilaterally subordinated to a chosen mission. A viable charter must avoid making promises that conflict with funded protections. Reserve impairment would require appropriate independent review and lawful response; no new recruitment or forced household payment as a modeled remedy.

## Model C — redemption order under terminal impairment
Separate terminal-loss fixture: 100 equal claims at 10, no future asset value or incoming funds, liquid cash R<=1000. Sequential settlement pays early claimants at par until cash exhausted; pro rata settlement divides remaining cash equally across units. At R=600 and early group 40 units, early receives 400 (10/unit), late receives 200 (3.333/unit), whereas equal pro rata gives 6/unit. The shift toward early group is 160 relative to pro rata. Neither rule restores par. Pro rata is an illustration of loss allocation, not an authorization to freeze or haircut real claims, and may not be legally permitted. An immediate reserve deficiency can differ from terminal insolvency when illiquid assets retain value.

## Verification
Run `node benchmark.js` (dependency-free JS, assertions enabled). Two identical JSON serializations in JS tool runtime; standalone Node CLI, CI, independent replication not run. 81 initial parameter cases and 60 surplus cases plus 18 redemption-priority cases. Exhaustively checked 99981 integer initial partitions against analytic frontier, 13260 surplus allocations against analytic feasibility, 18 terminal priority cases for cash conservation and first-group advantage. Counts are overlapping synthetic calculations, not statistical observations. Inputs selected by assistant for illustration, no calibration or preregistration. The exact committed benchmark and retained output accompany this report.

## Decision — no token-specific advantage established
At equal capital, assets, cash flows, redemption rules, voting rights and costs, relabeling an instrument as a token does not change these accounting constraints. Token transferability and secondary markets may alter transaction friction, price discovery and demand, but do not generate reserves or ensure price appreciation. Ordinary donations, grants, capped-return community investment and retained cooperative surplus can finance the same modeled infrastructure. The explicit candidate covenant is separation of (1) legally protected redemption assets, (2) disclosed loss-bearing development capital, (3) collective assets not pledged to private claims and (4) membership rights independent of holdings. This is an established design synthesis, not a novel asset class.

Retain purchasing-power improvement through genuine reductions in quality-adjusted essential costs as the primary goal. Avoid mandatory reserve appreciation, promises of guaranteed liquidity or deflation, permanent claims on future labor, and using essential services to support currency demand. All actual financing would require jurisdiction-specific legal, tax, accounting and financial regulatory review, host approval and real lifecycle cost/liquidity evidence. No recommendation to purchase any investment. Further token work should be contingent on documented transaction/coordination friction that ordinary money, existing cooperative finance or simple vouchers cannot solve. The next useful step is the VITA-004 host-led evidence gate, not further invented valuation estimates.
