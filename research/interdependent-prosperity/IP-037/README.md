# IP-037 - Durable intake and current-state guard

Private synthetic research only. No real data, purchases, funds, or operational decisions. The old IP-033 application is not changed; its original archive renderer does not use this guard. Use only in trusted offline reviewed environment. Node v22.16.0 with native SQLite, tested on Linux; Windows not yet qualified. Preserve exact source bytes (including line endings).

From the full authorized branch or extracted offline slice, in PowerShell:

```powershell
cd .\interdependent-prosperity
node --no-warnings IP-036/qualify.cjs
node --no-warnings IP-037/test.cjs
```

In a full repository first cd to side-projects/interdependent-prosperity instead. The earlier qualifier must produce SYNTHETIC_SLICE_REPLAY_MATCHED; the second prints the 27-check deterministic receipt matching IP-037/results.json. Two checks intentionally retain a known negative control, not a resolved security guarantee. Review RESULT.md before interpreting the output.

The guard exposes openIntake, recordIntent, runRecorded, liveResponse and currentView. Intake checkpoints and archive checkpoints must be retained outside the database. Commit an intent before calculating an offer; if completion is interrupted, retain pending record and review rather than automatically replay. A fresh response must be signed with the configured live key using the actual current upstream snapshot and independently known latest archive checkpoint, never simply echo the request's archive pin. currentView returns no current comparison when checks fail. It only attests a point-in-time comparison under honest authority assumptions; the test proves a dishonest signer can still fool it. The live provider is a synchronous injected function, not a network witness. No external witness or production authorization. Do not enter real participant details.
