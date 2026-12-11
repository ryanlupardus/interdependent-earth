# IP-038 - Community workspace

Private synthetic research only. Do not enter real records, conduct procurement, collect money, or expose the server to a network. One operator simulates every role; all keys and data are temporary. The browser displays point-in-time modeled comparisons, not a source of authority. The app is not an independently authenticated multi-user service.

From the extracted offline bundle's `interdependent-prosperity` directory, or the full research branch's `side-projects/interdependent-prosperity` directory, use a trusted local PowerShell session and Node v22.16.0 (built-in SQLite). Review the source first. Native tests were run on Linux; Windows is not yet qualified.

```powershell
node --no-warnings IP-038/app.cjs 8787
```

Open http://127.0.0.1:8787 in a local browser. Record fictional quantities, then evaluate cooperation. For the default 5/10/15/20 kg requests, simulate four individual approvals, supplier acceptance and reviewer approval. Record the adverse delivery fixture, review it, synchronize the archive, and review full modeled accounting. Dispute the result to see it withheld; synchronize and record a clean correction, review and synchronize, then produce a new accounting receipt. Try 5/0/0/0 (no group offer), 10/10/0/0 (blocked), and all zero (opt-out) in separate server sessions. Ctrl+C shuts down normally and deletes the temporary database files/keys; export history first if desired. No editable-session restoration or independent witness. Historical JSON includes archived snapshots, intake and the latest upstream packet at export with its imported flag; do not treat embedded pins as independent or current. Do not share private repository source or exports without authorization.

```powershell
node --no-warnings IP-036/qualify.cjs
node --no-warnings IP-037/test.cjs
node --no-warnings IP-038/test.cjs
```

The first two reproduced the prior 51 and 27 named checks, and the final HTTP suite passed 23 checks twice with identical stdout. The new app pins five direct dependencies and their inherited pins apply. The 23-check result is in results.json. The original application and archive renderer remain separate and do not enforce the new UI contract.

Optional graphical test: with Python and Playwright installed and Chromium available (set CHROMIUM to its executable path), run `python -B IP-038/browser-test.py`. It was blocked at localhost navigation by administrative policy in the execution environment; zero graphical workflow checks qualified. `python -B IP-038/static-review.py` renders the actual adverse HTML into Chromium without localhost navigation, checks desktop and narrow layouts; this is static QA only. Set IP038_SCREENSHOT to a new image path to save a historical screenshot. See browser-results.json and static-results.json. No graphical interaction or human usability claim. See RESULT.md for retained boundaries.
