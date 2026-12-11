# IP-033 — Integrated community purchasing demo

Private synthetic research only. Do not enter real records or expose the server to a network. No orders, payments, benefits or legal commitments. All roles and evidence simulated.

Obtain the full draft branch and its ancestors through your normal authorized Git workflow. Review the source. Node v22.16.0 with native SQLite is the tested runtime (Linux). From the repository root in PowerShell:

```powershell
cd .\side-projects\interdependent-prosperity\IP-033
node --no-warnings test.cjs
node --no-warnings app.cjs 8787
```

Open http://127.0.0.1:8787 locally. The fixed 5/10/15/20kg scenario qualifies under fictional stress; 10/10/0/0 blocks despite positive quoted difference, 5/5/0/0 lacks two eligible offers. Zero opts out. Restart the single-session demo to try another scenario. No real participant accounts. All prior dependency blobs checked before load. Export both JSON packet and separate demo pin before closing; temporary session is removed on normal shutdown. These are not independent attestations. To verify exported files from this folder, use `node --no-warnings -e "const fs=require('node:fs'); console.log(require('./workflow.cjs').verifyPacket(JSON.parse(fs.readFileSync('packet.json')),JSON.parse(fs.readFileSync('pin.json'))))"` after explicitly saving the corresponding exports under those filenames.

The initial quote qualification uses invented earlier weeks, not actual history. The browser-accessible UI was exercised through native loopback HTTP, not graphical interaction. Read RESULT.md and results.json for limits and evidence. The existing IP-021 app remains an earlier separate demo; only this entry point applies the new wrapper. No independent witness, rights, security, operational or empirical qualification.
