# Human Access Engine — IP-012

**SYNTHETIC_ARCHIVE_INTEGRATION_AND_EVIDENCE_GATES_DEMONSTRATED / REAL_ACCESS_UNESTABLISHED**

Research prototype, December 8, 2026. No real participant data, service entitlements, payments, bookings, deployment or verified community outcomes.

## Run from this directory
With a recent Node.js release supporting Object.hasOwn (Node 18+ recommended), and the inherited IP-006/007/008/010/011 directories intact:

```sh
node test.cjs
node cli.cjs archive
node cli.cjs demo
```

No npm dependencies. Archive command loads five previous result files, checks their Git blob IDs using SHA-1 over Git's blob header plus bytes, and extracts distinct source-tagged advisory sections. A mismatch stops loading; a Git blob ID is content identity, not truth or authenticity of economic claims. The native Node host has not been run in the available environment. Core and CLI tests passed with connector-sourced content and a mocked host. See verification.json.

Demo command evaluates a built-in fictional service comparison. demo-service.json retains the exact fixture for inspecting or writing tests; no live input CLI or operational data storage. The engine exports assess, bridge, loadArchive, fixture and manifest. Do not give it private records.

## Files
- PROTOCOL.md: frozen scope and tests.
- engine.cjs: pure read-only report adapters and synthetic assessment.
- host.cjs: native Node file/hash adapter (pending native replay).
- test.cjs, results.json, verification.json: retained tests and exact-source replay.
- cli.cjs, demo-service.json: offline interface and fixture.
- DATA-CONTRACT.md: semantics and field boundaries.
- RESULT.md: findings, limitations and next gate.

The archive bridge is not a workflow orchestrator. It does not rerun five upstream engines or join fictional institutions, time windows or quantities into a single economy. No combined monetary gain or human score. The five sections preserve negative outcomes and unknowns. No proposal becomes an approved or fulfilled transaction.

The next gate is IP-009 partner discovery, a locally controlled baseline and comparison with existing software/manual process; not deployment of this synthetic engine. Existing cooperative governance, data protection, worker participation and lawful authorization are prerequisites. No further synthetic scenarios can establish field effectiveness.
