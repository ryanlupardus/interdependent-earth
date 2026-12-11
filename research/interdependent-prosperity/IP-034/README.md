# IP-034 — Synthetic accounting extension

Private fictional demonstration only. No real records, money movement, wage decisions, consent or operational benefit. Requires the earlier research branch ancestors. Run from a trusted offline reviewed clone with Node v22.16.0 (native SQLite) and Python 3.13.5. Tested on Linux; not qualified on Windows.

From repository root in PowerShell:

```powershell
cd .\side-projects\interdependent-prosperity\IP-034
node --no-warnings test.cjs
python -B manual.py
```

The test drives the IP-033 synthetic session through authorization, delivery, review, accounting, dispute and correction. It prints the deterministic receipt with line and group results. The Python worksheet compares the retained results.json to separately specified arithmetic; it does not verify external evidence.

accounting.cjs exposes anchor, compute, seal and verify. seal/verify use the exact earlier packet and its externally supplied expected pin plus a separate accounting signature and pin. Only fictional fixture use is qualified; no live input, payment, persistence or UI integration. No production authorization. Review RESULT.md for limitations. In particular, same-process simulated pins cannot establish current independently trusted custody, and a falsely labeled source can still pass.
