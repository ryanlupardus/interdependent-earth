# IP-040 - Streamlined local community workspace

Private fictional research only. One operator simulates all roles. No real records, purchases, money or consent. Run in a trusted reviewed offline environment with Node v22.16.0 (native SQLite). Linux qualified, Windows not yet tested. Preserve original source bytes and line endings. Do not expose the local server to a network.

From the extracted bundle's interdependent-prosperity directory (or full branch's side-projects/interdependent-prosperity), in PowerShell:

```powershell
node --no-warnings IP-040/app.cjs 8787
```

Open http://127.0.0.1:8787. For default quantities 5/10/15/20 kg, record and evaluate, simulate each household's choice, supplier acceptance and reviewer authorization, record a fictional delivery and review it. Outcome review synchronizes its exact snapshot automatically; full accounting remains a separate review. A dispute synchronizes but always suppresses current accounting. If synchronization fails, use explicit recovery; do not repeat the human decision. A reviewed result can still be disputed while synchronization is pending. Stop on uncertain upstream outcome. Export historical JSON before closing; normal shutdown deletes temporary state. No restart or independent latest-checkpoint custody.

```powershell
node --no-warnings IP-040/test.cjs
node --no-warnings IP-040/http-test.cjs
```

Compare output against results.json and http-results.json respectively. Final suites ran twice identically, 13 controller and six actual loopback HTTP checks. No browser or human workflow qualification. Read RESULT.md for scope, the limited fault injections, and unresolved recovery/authority boundaries. Earlier IP-039 manual worksheet remains the comparison specification; all scenario economics are fictional.
