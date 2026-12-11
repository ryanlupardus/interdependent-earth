# IP-011 — State consumption and physical access screen

2026-12-08. **SECONDARY_STATE_AGGREGATE_SCREEN_COMPLETED / LOCAL_CASH_AND_NEEDS_UNQUALIFIED**. Exact IP-010 parent 5af7ed4b17096db1210d4b1fdf1c741e695a83b6. Protocol committed 41e7349cbd6cfd2f0c262b8cbc9062dcff625f21 after exploratory source review and before numerical calculation. No new field observations.

## Source and reproduction
HCES 2023–24 (Aug 2023–Jul 2024), report 592, Statements 3R/3U printed S5/S11 (Himachal Pradesh column 12); Statements 5R/5U printed S28/S29 named HP row. Official catalogue identifies HCESAFY24018ANN, HCESAFY24019ANN, HCESAFY24022ANN, HCESAFY24023ANN. Official PDF URL https://www.mospi.gov.in/sites/default/files/publication_reports/Final_Report_HCES_2023-24L.pdf and alternative government-hosted copy could not be opened directly; screenshot attempt could not resolve a PDF reference. Detailed values transcribed from https://www.scribd.com/document/864469582/Final-Report-HCES-2023-24L text copy; official indexed report Statement 1 and factsheet corroborate rounded totals only. No primary file/hash, independent row validation, microdata, current prices or local distribution. Official methodology at https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2097601&lang=2&reg=3 and indexed factsheet/report confirms estimates exclude additional welfare-item imputation but include some other in-kind consumption; free health/education not imputed. Not all cash spending, minimum needs, incomes or Tibetan-specific figures.

Run node screen.cjs from this directory. 47 repeated arithmetic/source-format checks each of two identical JS tool-runtime executions. Exact committed code and input at eedceb22ad81fb495948b23a5d98d1e910e65495 read back and replayed in JS runtime with mocked require/console, matching retained result. Source a169e6297e6af874bd198fac61baf3af5e2dba0b, input 8af12444cd94b06aaef34f0c5db8653e4374ceae, output 97e7762f693190364d836a585701c4aed1e457cc. No standalone Node or independent primary-source verification. Retain aggregate rounding residuals explicitly: rural food item residual +0.01 INR, nonfood -0.01, total zero; urban food -0.01, nonfood +0.01, total -0.01. Values integer paise in summation; displayed ratios rounded.

## Descriptive result

| Sector | Total MPCE INR | Food INR / share | Selected staples INR / share | Broad-access scope INR / share |
|---|---:|---:|---:|---:|
| Rural |5824.67|2605.60 / 44.73%|525.90 / 9.03%|4469.89 / 76.74%|
| Urban |9223.00|3495.64 / 37.90%|593.21 / 6.43%|6979.85 / 75.68%|

Broad access includes all food, fuel/light, education, medical, conveyance, rent, durables. It is NOT an essential-only or entirely addressable spending basket. Staples include cereals/substitutes, gram, pulses, sugar, salt and edible oil. For urban scope, reducing total measured consumption value 10% at equivalent service requires 155.48% reduction in staples (impossible within this arithmetic), 42.99% in staples+fuel+transport+durables, 26.38% all food, 13.21% broad access. Corresponding rural requirements 110.76%,34.99%,22.35%,13.03%. At uniform hypothetical 20% reduction in staples, equivalent total consumption value difference 1.29% urban and 1.81% rural; not cash savings. Scope comparisons overlap and are not additive. At four times urban mean, 20% staple scenario INR 474.57/month equivalent, total illustrative reference INR 36,892. This is not a typical or minimum household budget. Actual cost reductions could be far smaller, zero, negative, or additional access could require more resources. No evidence of 20% cost reduction. Do not extrapolate to all consumers, years or cities.

## Material flows

| Sector | Rice kg/person/month | Wheat | Total cereals |
|---|---:|---:|---:|
| Rural |3.897|5.701|9.973|
| Urban |3.383|5.278|8.734|

At the urban reference quantity, 100 illustrative people consume 873.4 kg cereal/month; 1000 illustrative people 8734 kg/month (104808 kg across 12 identical months). Physical demand scale is illustrative, not an order, forecast or adequate diet. Actual household composition, nutritional need, culture, preferences, supply/seasonality, storage losses and affordability are unknown. No farm acreage, water, energy or labor quantity inferred. Current institutional/public food stocks are not established.

Existing Indian provision: DFPD official PMGKAY description https://dfpd.gov.in/pradhan-mantri-garib-kalyan-anna-yojana/en describes free entitled foodgrains for five years from 1 Jan 2024, 5 kg/person/month for PHH, distinct household-based AAY entitlement. July 2026 parliamentary answer discusses proposed AAY amendment; don't assume legal changes or eligibility. Five kg is ~57.25% of urban observed average cereal mass, 50.14% rural, purely arithmetic across different denominators; NOT coverage, diet sufficiency, additional quantity or savings. Do not assume any particular household receives this. State Economic Survey 2024–25 HTML https://himachalservices.nic.in/economics/en-IN/eco-survey-2024-25.html reports 3387/5330 shops run by cooperatives as of 31 Dec 2024 (63.55%). Subsequent indexed 2025–26 Table 5.3 https://himachalservices.nic.in/economics/pdf/en-economic_survey_2025-26.pdf#page=114 shows 3395/5389 (~63.00%); primary file not captured, no current shop count. Strong institutional prior art for cooperative delivery, not proof of effectiveness or local availability.

Time Use Survey 2024 PIB https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2106113&lang=2&reg=48 reports all-India participation in unpaid domestic services for household members among persons age six and above 27.1% male/81.5% female on reference day. Not HP rates or amount of time for this community. Crucial guard against replacing monetary expense with uncompensated burden.

## Funding
Fictional 100-user service costs INR 100000 before and INR 80000 after real resource cost reduction. At 80000 fees, fully passes on 20000 savings; at 50000 fees and 30000 transfer, 50000 lower user payments consist of 20000 real efficiency and 30000 funding transfer. At zero fee, needs INR 80000 financing to cover service cost. At 50000 fee with no transfer, shortfall INR 30000. No actual funding/operations. See MATERIAL-ACCESS.md for distinctions and service accounts.

## Conclusion / next gate
Procurement of a narrow staples category may be useful for learning, not sufficient to materially transform average total dependency. Broader physical service access, public and cooperative delivery, inclusive governance and financing must be considered. The state means cannot identify unmet need, actual cash savings, an income floor or the physical resources required for a decent life. No forecast of Dharamshala, Tibetan community impact, self-sufficiency, environmental savings or future adoption. No institutions contacted; legal/ethics, source, local access and partner review outstanding.

Next: IP-012 should prioritize a partner-reviewable access-and-service evidence schema and integration of IP-006/007/008/010 advisory outputs, including abstention and comparison to existing systems. Do not treat more hypothetical percentage reductions as evidence. Any broader sector work should qualify primary actual physical supply, capacity, costs and rights, and co-design meaningful outcomes before intervention. Keep IP-009 partner discovery as the critical empirical gate.
