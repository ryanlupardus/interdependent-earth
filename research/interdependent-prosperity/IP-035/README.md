# IP-035 — Persistent economic accounting archive

Synthetic private research only. Do not enter real records, use for accounting or financial obligations, or expose the code to a network. No production authority. Requires a reviewed trusted offline checkout; Node v22.16.0 with native SQLite. Linux native core tests passed; Windows and actual prior-module integration unqualified.

From repository root in PowerShell after obtaining the complete research branch and ancestors:

```powershell
cd .\side-projects\interdependent-prosperity\IP-035
node --no-warnings test.cjs
node --no-warnings integration-test.cjs
```

The first command tests the real persistence layer with a cryptographically signed synthetic TEST-DOUBLE upstream verifier. It is independent of earlier module availability. The retained results.json reports 31 checks. The second uses the real pinned IP-033/IP-034 modules; it stopped in this environment before any test case due to missing local dependencies. Do not conflate them. Run the second twice on the authorized full clone, retain outputs and exact commit, and do not mark qualified if it fails.

The journal exposes open, append, inspect, exportLog, restore, recoveryCandidate and close. Trust is configured outside the database; every append is compare-and-swap against the latest externally held checkpoint. Use only reviewed adapter.cjs for the intended full stack; test double does not validate real upstream state or IP-034 calculations. No persistent original session writer or keys; archive is a review snapshot history. Do not automatically adopt a recovery candidate. Do not store private keys or records in this repository.

Optional standalone read-only review generator (requires an existing properly populated archive and independent trust/checkpoint files):
```powershell
node --no-warnings render.cjs archive.sqlite trust.json latest-pin.json review.html
```
The generated HTML is a view, not an attestation or current source of authority. The program refuses to overwrite output. No actual integrated archive export is retained here because the pinned integration replay is blocked. Review RESULT.md before use. The original browser app remains separate.
