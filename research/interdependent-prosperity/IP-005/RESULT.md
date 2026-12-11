# IP-005 — Local procurement evidence screen

2026-12-08. **LOCAL_MARKET_DISCOVERY_COMPLETED / PRIMARY_DATA_AND_PARTNER_VALIDATION_PENDING**. Exploratory source discovery preceded protocol; arithmetic rules committed at 9dcfac8b0e66bfbf687d589e15beff5efb627040 before execution. Exact IP-004 parent d8d610cf7017210f4253d98f866532cabea21202.

## Inputs and reproducibility

21 dated price rows (3 markets, 7 commodities, same named variety and FAQ grade, 7 December 2026), 10 numeric mirror comparisons on 9 unique rows, and 3 weaker earlier tomato records dated 5 December (grade and variety unavailable). All are third-party displays of reported AGMARKNET observations. No publisher extract, arrival quantities, firm quotes, invoices, delivery costs or data on who benefits. No independent origin corroboration. See SOURCES.md and market-sample.json. All source URLs mutable. No private data or transactions.

Run node screen.cjs from this directory. Two identical JS tool-runtime runs, 199 repeated runtime assertions each; standalone Node replay and independent source verification outstanding. The assertions check the retained transcription's structure, mirror equality and calculation consistency, not the truth of publisher records.

## Same-day comparison

INR/kg (source INR/quintal divided by 100):
| Commodity | Dharamshala | Nagrota Bagwan | Palampur |
|---|---:|---:|---:|
| Potato |11|12|16.5|
| Onion |37.5|39|37.5|
| Cabbage |11|15|12|
| Cauliflower |12.5|16|12.5|
| Brinjal |21.5|22|22.5|
| Carrot |22.5|23|23.5|
| Tomato |26|23|23.5|

Dharamshala is lowest or tied in six of seven sampled categories. For an illustrative 700 kg basket (100 kg each), all-local modal cost is INR 14,200, Nagrota 15,000, Palampur 14,800. Split-modal cost 13,900 (only tomato switches), gross difference INR 300 (2.112676%). This is arithmetic, not achievable savings, and ignores delivery, spoilage, coordination, actual offers and capacity. Net scenario at incremental costs 0/100/300/500: +300/+200/0/-200 INR. Break-even extra cost INR 300 total, INR 3/kg switched tomato.

No alternative has strictly positive local minimum minus alternative maximum among the 14 comparisons; this diagnostic is not a confidence interval or contractual guarantee. The reported ranges overlap or touch. Weak 5 Dec snapshot: tomato Nagrota modal INR 2.50/kg below local and Palampur INR 1.50/kg below; both lack grade/variety and no positive range separation. Neither establishes persistence or trade feasibility.

## Implications

Do not assume inter-market arbitrage, price transparency alone, or a wholesale-to-retail spread creates real cooperative gains. Dharamshala's market appears price-competitive in this small selected snapshot. No conclusion about citywide affordability or overall economic efficiency. Identify actual duplicated work, delivered-cost differences, purchasing volumes, avoidable waste and payment delays instead.

Tibetan cooperative infrastructure is a stronger institutional starting point than inventing a marketplace: the federation lists food and grain products; local handicraft cooperative reports its own purchasing committee, democratic board and audits. Existing practices may already solve the problem. Consider one consistent dry staple (rice/pulses) with adult institutional buyers and ordinary supplier quotes; do not infer domestic availability from an export product listing. Vegetable logistics and nonfood procurement remain options if partners identify need. TCV identifies kitchen and electricity expenses, and Sarah College describes a common kitchen; this supports inquiry about institutional demand, not willingness, budgets or an intervention. No studies involving children.

## Decision and next gate

Proceed with offline local-first quote and invoice comparison prototype (IP-006) on synthetic records clearly labeled, using FIELD-PACK.md. Do not start a live marketplace, currency, pooled finance or automated procurement. Manual spreadsheet comparator required. Need partner-led permission, minimum data, eight-week observational baseline target, appropriate legal/ethics review, valid comparable delivered quotes and independently verified actual costs before operational benefit claims. If no measurable need, stop or redirect. No claim that this advances compassion or agency until separately assessed with participants. Do not repeat previous synthetic optimization without a concrete implementation question.

## Limitations

Selected one-day sample after inspecting accessible sources; no statistical sampling, source checksum, primary dataset, true quote, actual institutional demand, route cost, private margin, current arrival volume, realized savings or welfare measure. Official API/page direct access failed; no authenticated API retrieval attempted; consumer price report requires CAPTCHA, not bypassed. Historical market arrivals 2020–21 are context only. No institutions contacted, no endorsement sought. No local economic impact forecast or annualization.
