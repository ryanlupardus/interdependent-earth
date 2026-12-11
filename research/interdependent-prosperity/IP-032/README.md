# IP-032 — Unified Interdependent Prosperity research console

Private research only. Not a production platform, economic recommendation, permission to collect data or host authorization.

## Run from a trusted authorized full clone

Obtain this draft branch and its complete ancestors through your ordinary authorized Git workflow. Review all scripts and inputs before executing them. Use a trusted offline environment, Python 3.13.5 and Node v22.16.0 (with built-in experimental SQLite), plus Git. Do not use Python -O or Node startup hooks. Native Windows execution and cross-version equivalence remain untested.

From the repository root in PowerShell:

```powershell
cd .\side-projects\interdependent-prosperity\IP-032
python -B engine.py catalog
python -B engine.py replay IP-022 IP-025 IP-026 IP-029 IP-030 IP-031
python -B engine.py brief
python -B engine.py replay all
python -B test_engine.py
```

Catalog does not execute research. Replay takes explicit phase IDs or all; output is JSON with exact match, blocked or failed status. Replay all deliberately exits nonzero for any blocked/failed phase; do not interpret a partial report as full qualification. The newer adapters stage exact pinned files and compare outputs to retained bytes or the selected JSON field. IP-018 must be available with original historical Git objects for delegated legacy phases. IP-021 replay starts its existing synthetic loopback HTTP test only; no full browser pass. Never execute the scripts on untrusted inputs or a shared operational machine. No external network access intended, but this is not a security sandbox. The console cannot execute on arbitrary real cases or authorize actions. For partial staging, use --root pointing at the parent directory containing IP-xxx siblings, before the command. The delegated legacy adapter expects the original side-project directory inside a full repository checkout.

Read RESULT.md for actual scope. The local receipt replay-all.json has 6 matches and 19 blocked entries, not a failed GitHub inventory or complete release audit. brief.json is the actual native demonstration output; no combined benefit across different fixtures. test-results.json documents 18 wrapper checks; only six adapters exercised. The original purchasing app remains separate at IP-021/app.cjs and is strictly fictional. No field use, funding, new license or rollout authorized.
