# IP-042 - Versioned synthetic economic participation

Private fictional research only. No actual participants, sourcing, purchases, payments, consent or operational authority. This is a tested backend and archive adapter, not a new browser application. The IP-040 signed fixed-fixture app and IP-041 unsigned editable workbench are unchanged.

Use reviewed, trusted offline source and Node v22.16.0 (native SQLite). From the extracted bundle directory or repository side-projects/interdependent-prosperity directory:

```powershell
node --no-warnings IP-042/test.cjs
```

Compare stdout with results.json. The test uses real preceding calculation modules and archive, generated fictional role keys and temporary databases. It demonstrates editable quotation revisions, separate approvals, supplier and reviewer signatures, recorded outcomes, separate accounting signatures, disputes, correction and restore. Test keys are not retained. Never enter real information.

API: participation.cjs exports policy, empty, makeEvent, replay, makeTrust, open and accountReceipt. The caller supplies the fixed public-key policy and archive trust outside the database, the latest independently retained archive checkpoint, the appropriate role-signed event, and the archive writer signature. Each append returns the new checkpoint. The accountant signs the exact accepted calculation separately. Inspect returns the comparison only at the supplied checkpoint; it cannot establish independent currentness. Keep policy and trust along with the separately held latest checkpoint for verification; a historical export is not independently trusted or necessarily latest. The nested IP-041 calculation is still a preview calculation; signedScope binds the outer IP-042 review. No conversion to an IP-034 receipt.

The inherited archive limit is 24 events, including accounting reviews. The wrapper reserves its final slot for a dispute. At capacity, stop; no migration or subsequent correction is implemented. Do not bypass the wrapper. See RESULT.md for boundaries. No UI, HTTP, Windows, independent key custody or real economic qualification in this phase.
