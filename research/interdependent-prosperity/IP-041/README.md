# IP-041 - Editable economic scenario workbench

Private synthetic research only. No actual people, quotes, payments, commitments, or data collection. This is a separate unsigned preview tool; IP-040 remains the signed fixed-fixture workflow. Do not import a preview as an approved or reviewed economic record.

Use a trusted offline local environment, Node v22.16.0 (tested on Linux). From the extracted bundle's interdependent-prosperity directory or corresponding repository directory:

```powershell
node --no-warnings IP-041/app.cjs 8787
```

Open http://127.0.0.1:8787. Enter fictional quantities, ordinary unit prices and freight, individual coordination, and two group quotes with capacity ranges. Alternatively load the explicitly labeled example, then submit it. Monetary inputs are rupees with at most two decimals; calculations use integer paise. Zero quantity opts out. For a qualified preview, enter delivery quantities and quality, actual shared freight, item and other costs, payment amounts, wages, work minutes and conditional caps. Explicitly enter zero when appropriate. The adverse example is available only for the original exact quote. Review the hypothetical comparison or export JSON. A newly submitted quotation invalidates the old outcome. The workbench is temporary and does not restore a session or preserve prior edits; export separately if needed. Stop the server with Ctrl+C.

```powershell
node --no-warnings IP-041/test.cjs
```

Compare output with results.json. The 18 named checks passed twice with byte-identical receipts, including six loopback HTTP checks. No graphical interaction or Windows qualification. See RESULT.md. The ordinary signed workflow is still available separately at IP-040/app.cjs. Do not expose either to a network or enter real data.
