# Economic Perception Engine — IP-006

**Offline, synthetic-only demonstration.** No real participants, quotes, payments, orders or field validation.

## Try it

Download `demo.html` from this directory and open it locally in a modern browser. No server, package installation, external assets or network calls are required by the page. Change the synthetic prices, capacity, common expense and opt-in boxes. The engine explains whether a proposal qualifies. Reset restores the original example. The reconciliation example is fixed, not a simulated real delivery.

Or from this directory with Node.js (modern version supporting BigInt):

```sh
node test.cjs
node cli.cjs demo
node cli.cjs plan demo-cycle.json
node cli.cjs reconcile demo-cycle.json demo-record.json
```

No npm dependencies. CLI outputs JSON; invalid input/usage exits 2; ordinary abstention is a valid output, not permission to proceed. Do not supply actual participant or business data. The SYNTHETIC mode flag is a scope marker, not a security control.

## Data contract
See demo-cycle.json and demo-record.json for complete required fields. Each cycle has identical product, grade, kg unit, delivery point/day, payment and return terms; integer kg and integer INR paise. Costs must explicitly state zeros when not applicable; do not substitute zero for unknown. Each request has its own comparable firm baseline quote and consent reference. Group quotes are binding offers as represented by the synthetic fixture, not independently verified. Common charges minus credits are allocated by kg, largest remainder with stable ID tie-break. Buyer-specific group costs are additional and must not duplicate common costs. Maximum 8 buyers and 16 group quotes. Only one proposed group per cycle, no multi-cycle allocation. Evidence references are pointers to records held elsewhere, not proof of their truth.

Record actual incurred comparable cost, not just amount paid. Use one outcome per buyer with matched terms, quality-confirmed full usable quantity, distinct invoice IDs, and acceptance/approval references. Retain replacement costs for rejected goods without double counting. Payment status is explicitly separate. Missing outcomes or incomparable delivery cause abstention, not a claim of zero cost. Persist original cycle externally; no authenticated storage or signature system.

## Files
- PROTOCOL.md: frozen scope and arithmetic
- engine.cjs: deterministic proposal and reconciliation logic
- fixture.cjs, demo-cycle.json, demo-record.json: synthetic fixture
- test.cjs, results.json: 40 named checks and exact results
- cli.cjs, demo.html: offline interfaces
- verification.json: exact source replay with mocked host
- RESULT.md: interpretation, limitations, next gate

## Safety and next steps
Not production-qualified. No real browser or standalone Node execution in this environment, deployment, data security review, local-language usability evaluation, regulatory review or economic validation. Quote comparability and cost fields are supplied by humans, not independently established by the engine. Compare against ordinary spreadsheet procurement before any expansion. A cooperative partner must co-design the workflow, approve evidence collection and evaluate distributional consequences. No payment or order execution functionality.
