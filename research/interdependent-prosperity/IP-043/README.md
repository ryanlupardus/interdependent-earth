# IP-043 - Integrated synthetic participant workspace

Private fictional research only. Do not enter real participant information, quotes, payments, orders or consent. One local operator simulates every role. No authentication, independent custody or operational authority. Use trusted reviewed offline source with Node v22.16.0 (built-in SQLite); Linux tested, Windows not yet qualified. Preserve original bytes.

From the extracted bundle directory or repository side-projects/interdependent-prosperity directory, in PowerShell:

```powershell
node --no-warnings IP-043/app.cjs 8787
```

Open http://127.0.0.1:8787. Enter fictional quantities, unit prices and expenses or prefill the example. Explicitly record the input version, then evaluate. A qualified proposal allows separate simulated household choices, supplier acceptance and reviewer authorization. Editing before supplier acceptance clears active choices. Enter invented delivery, costs, paid and unpaid work; confirm nonoverlap, record, review the exact inputs and separately simulate accounting review. Dispute to withhold comparison; a corrected record requires acceptance and accounting again. No actual transfer is made. Zero quantities opt out. Use a new session for each separate scenario. The archive is limited to 24 events; ordinary actions stop at 23, including withdrawal. The last slot permits an eligible dispute only. At capacity, stop; migration is unimplemented.

Export the historical JSON from the link before shutting down. Ctrl+C normally deletes the temporary database and keys. To restore an exported file for read-only historical inspection:

```powershell
node --no-warnings IP-043/app.cjs 8788 history.json
```

Open http://127.0.0.1:8788. This verifies the internal consistency of the archive under the exported public keys and checkpoint, not independent authority or freshness. It cannot resume editing or restore signing keys. Old valid exports remain historical, not current. Do not expose either server to a network.

```powershell
node --no-warnings IP-042/test.cjs
node --no-warnings IP-043/test.cjs
```

The first reproduced 22 prior checks byte-for-byte. The new suite passed 10 grouped native loopback HTTP checks twice with identical results.json. Optional Python/Playwright Chromium smoke test: `python -B IP-043/browser-test.py` (set CHROMIUM to the local Chromium executable). It was blocked before the first graphical check by administrative localhost policy. No actual graphical navigation, form interaction, accessibility or Windows qualification. Read RESULT.md for the full boundaries.
