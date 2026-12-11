# IP-036 - Offline qualification

Synthetic research only. No actual orders, obligations, personal data or deployment. This is a narrow source-only replay bundle, not the full repository or an operational application. Review the source before execution and run in a trusted offline environment. Tested with Node v22.16.0 on Linux (Windows not qualified). Requires native Node SQLite; no npm install.

From the interdependent-prosperity directory:

```powershell
node --no-warnings IP-036/qualify.cjs
```

Or, from this directory:

```powershell
node --no-warnings qualify.cjs
```

Expect SYNTHETIC_SLICE_REPLAY_MATCHED if 18 inputs match the pinned Git blob identities and all three suites each reproduce their retained outputs twice. qualification.json is the actual Linux receipt. A different platform may have a different runtime/platform field; the test receipts must match exactly. Nonzero exit indicates the slice is not qualified. Do not modify the expected receipts to make a test pass. Preserve original file bytes, including line endings. If checking out on Windows, use a separate authorized clone with core.autocrlf=false or use the exact-byte ZIP supplied with IP-036. The runner checks its dependencies, not itself; verify code and provenance through the pinned repository commit. It is not a security sandbox. The ZIP is a private working copy, not a new license or distribution grant.

See RESULT.md for what was and was not verified. fullstack.json and boundaries.json are native outputs; missing-source.json and changed-source.json are negative controls. The included earlier IP-021/app.cjs is a pinned dependency; this bundle does not contain the IP-033 browser application, restore an editable purchasing session, or provide operational approval. No private signing keys or databases are included. Nothing here establishes economic benefit or real authority.
