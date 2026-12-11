# IP-001 — Dharamshala pilot and platform design

Status: proposal, not authorized fieldwork. Local partners co-design scope and decision rights; no data collection or interventions yet.

## 1. Starting point

Invite the Federation of Tibetan Cooperatives (E17) or a local cooperative (E18) to discuss a voluntary procurement feasibility study. Include women, small suppliers, employees, non-members and neighboring Indian suppliers where relevant; do not use ethnic identity or religious participation to restrict ordinary access or to infer preferences. No religious authority is needed for enrollment. Do not use the Dalai Lama's name, likeness, quotations in marketing or implied endorsement without appropriate permission; later share independent results with his office if the community wishes. No outreach has occurred.

Select a partner with a recurring procurement category, a decision-maker, consent to share minimum necessary data, baseline invoices and willing suppliers. Prioritize one repeat-purchase category such as dry food staples; consider nonfood supplies if partners prefer. Do not handle medical procurement or disrupt access to essential food. Existing suppliers should have an opportunity to participate and explain services and costs.

## 2. Bounded sequence

Stage A (2–4 weeks planning target): partner-led listening, interviews, data inventory and legal/ethics scoping. Ask what problems participants actually want solved. Obtain signed agreements on data, governance, funding, grievances and independent publication. Select category and cost boundaries. Exit if no real need or partner mandate.

Stage B (4–8 weeks): synthetic-data prototype and offline baseline exercise on consented business records only after approvals. Collect 8–12 weeks of comparable historical invoices where possible and identify feasible pooled orders. Assess actual supplier capacity, prices, quality, delivery, labor and participant time. No automated financial commitments. Use usual bank/payment providers and existing procurement process.

Stage C (8–12 weeks): small operational feasibility study, illustrative target 5–10 institutional buyers, 5–10 suppliers, one category; size determined by partner and baseline feasibility. Manual ordering and approval; preserve ordinary fallback and nonexclusive procurement. No household enrollment needed initially. Retain baseline comparator. Assess disruptions, adverse events and net benefits weekly. A small pilot cannot establish general causal effects.

Stage D: only if Stage C is feasible, preregister an appropriately powered comparative study. Compare ordinary practice, coordination-only and coordination plus evidence-linked relational disclosure; consider information-only arm if viable. Randomize institutions or staged rollout if contamination permits, stratify baseline size, use intention-to-treat and cluster-level inference. Predefine estimands, missing-data handling, attrition, uncertainty and subgroup policy; simulate power using baseline variability, not assumed effects. Avoid collecting political or religious affiliation. Respect safety/ethics review and local consent.

## 3. What to measure

Primary material endpoint: quality-adjusted net delivered unit cost relative to contemporaneous comparison and baseline, inclusive of fees, time, logistics and spoilage. Record quantity, quality rejects, stockouts, fulfillment rates and payment timing.

Primary association endpoint for a later powered study: accurate comprehension of actual upstream actors, flows and uncertainty in a participant-reviewed scenario assessment (not a morality score). Secondary: whether participants can identify a realistic action or grievance route, voluntary use of options, perceived autonomy, fairness, trust, ability to decline and net supplier income. Question translations and instrument validity need review. Use confidential voluntary feedback, including dissent and nonparticipants. Never infer trust or moral worth from transaction counts.

Physical outcomes: verified kg of waste, transport distance, energy/water where material and available; label estimated or missing. Do not infer environmental benefit from locality alone. Report effect intervals and denominator; no composite prosperity score.

Adverse outcomes: unpaid coordination workload, late supplier payment, price pressure, quality loss, exclusion, buyer/supplier concentration, privacy events, coercion, complaints and harms to existing distributors/workers. Review who gains and loses.

Provisional feasibility gates (to be agreed BEFORE observing outcomes): at least two repeat buying cycles and enough records to reconcile >=95% of eligible transaction value; positive recurring net buyer-plus-operator savings after documented costs, no serious unresolved safety/privacy/coercion events, no material deterioration in delivery or supplier payment, no evidence of systematic supplier harm, and a majority of eligible participants voluntarily choosing another cycle without a recurring research subsidy. These are proposed decision rules, not scientific thresholds; supplier welfare and distribution must be evaluated separately. If unsuccessful, retain negative results, compensate agreed research costs and halt or redesign. Do not use gates as a pretext to withhold ordinary necessities.

## 4. Software MVP

Mobile-friendly web application or spreadsheet-first prototype; use existing commerce tools where feasible.

- Directory: organization, role, products, capacity, consented contact; no public household identity, sensitive location or belief.
- Needs and offers: quantity, unit, quality, lead time, approved price and availability.
- Opportunity analysis: group compatible requests, compare quality-adjusted delivered quotes, capacity and cost. Output proposed options with assumptions, provenance and tradeoffs. A designated human approves.
- Order/reconciliation: purchase order, supplier acceptance, delivery, invoice reference, payment status imported/recorded from external rails; never payment credentials, fund custody or autonomous execution.
- Impact ledger: matched counterfactual, actual quantities/costs, net savings, costs and supplier consented margin data, physical quantities and evidence status.
- Participant controls: role-scoped access, consent/withdrawal, exports, data correction, disputes, alternative choices, accessible language/offline support.
- Aggregate reporting: meaningful sample sizes, avoid reidentification; never publish detailed financial or personal records.

Minimal schema: organization, role, consent_grant, item, offer, demand, quote, opportunity, approval, order, delivery, invoice_ref, payment_ref, observation, evidence, cost_record, dispute, revision. All monetary values integer paise; units explicit; identifiers nonsemantic; audit changes and reconcile totals. Public aggregate reports exclude secrets. Avoid immutable personal data; retention/deletion workflow; pseudonymous ID mapping under local control. No blockchain required.

Security: tenant isolation, least privilege, MFA for administrators, encrypted transport and storage, backups and restore drills, access logs without sensitive payloads, rate limits, reviewed imports, idempotency, reconciliation and incident response. No confidential business information in external AI prompts without authorized agreement. AI may summarize verified evidence, never invent suppliers or determine eligibility. Independent security and rights review before deployment.

Build-versus-reuse: Open Food Network for producer/buying workflows; existing cooperative ERP/spreadsheets for books; conventional optimization for matching; Perception Lab concepts for evidence links. Code reuse is not approved by README similarity; audit dependencies, ownership and licenses. No need for mutual credit, AI agents, universal welfare ledger or pooled assets to test initial value.

## 5. Next engineering gate (IP-002)

Use only synthetic records with known ground truth. Build an offline CLI or simple spreadsheet-based matcher producing a transparent opportunity report. Compare to manual grouping and best individual quotes. Test unit conversion, capacity constraints, price/quality mismatches, duplicate invoices, missing costs, infeasible demand, negative savings, adverse supplier effects, evidence provenance and abstention. Publish scenario fixtures, tests and negative cases. Do not build a live marketplace before partner workflow discovery.

Provisional resourcing: one technical developer and one compensated local coordinator; independent legal/accounting and evaluation reviewers as needed. Budget and schedule require supplier quotes, partner agreement and workload validation. No claim of a ready-to-deploy platform.

## 6. Governance and dissemination

A participating cooperative or local accountable host should hold operational control; vendor receives transparent agreed compensation and cannot lock in data. Establish conflict disclosures, complaints, appeals, meaningful exit and fallback, independent evaluation and a community decision about expansion. No endorsements, no public fundraising or external financial transfers until appropriate authorization. Any later fund or shared asset arrangement needs separate legal and economic design.

The initial report should publish both benefits and harms in plain language, with scope, denominators and uncertainty. Seek broad consent before publicizing the community's participation. The goal is to learn whether the model improves people's lives, not to recruit people into an unproven worldview.
