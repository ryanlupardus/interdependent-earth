# IP-018 — Native technical qualification

2026-12-09. **TWO_NATIVE_PHASE_REPLAYS_MATCHED / FULL_RELEASE_QUALIFICATION_BLOCKED**. Parent IP-017 cd4d19cade73f7f965135754ef143e0a805ae2ea. Research only. No deployment, public release, licensing change, or real operational data.

## Reproduce in a trusted local clone

The inherited exact commit must exist locally. Use a recent Node.js (tested v22.16.0 on Linux), Git, and a trusted offline environment with adequate resources. Review all historical scripts before executing; a temporary working directory and child process do not constitute a security sandbox. No npm install required for the selected scripts.

From the repository root after obtaining the IP-018 research branch through normal authorized Git access:

```powershell
node .\side-projects\interdependent-prosperity\IP-018\replay.cjs .
```

To select only the already exercised phases:

```powershell
node .\side-projects\interdependent-prosperity\IP-018\replay.cjs . IP-006 IP-011
```

The runner reads blob bytes from the pinned inherited commit, independently recomputes their Git SHA-1 object IDs, stages only the specified files in temporary directories, executes the entry points with native Node, and checks output against retained JSON (including reconstructed chunks). It does not check out a branch, edit original tracked files, merge, commit, install dependencies, or intentionally contact a network. It sets noninteractive Git flags and a no-lazy-fetch hint; use an offline full clone to prevent any lazy object retrieval. It reports phase failures and exits nonzero if any selected phase fails. It applies a per-process 120-second timeout and 64 MiB output cap to regular calls. Full replay may require adjusting resource limits with documented review; do not change historical inputs to pass.

14 planned phase entries: IP-002 through IP-008, IP-010 through IP-016. IP-001/009/017 are primarily conceptual/documentary and excluded. IP-006 includes native CLI checks, IP-012 archive and demo CLI checks, IP-015 example packet renders. Only IP-006 and IP-011 actually exercised natively so far; remaining entries and full pinned-commit path are unqualified. Chunk comparison rules based on retained schemas inspected through connector; not assume all pass. Browser demo, all wrapper behavior, cryptographic signatures, security, cross-platform equivalence, independent scientific replication and human usefulness are not qualified.

## Read the evidence
- native-harness-receipt.json: actual native receipt, local fixture commit explicitly distinguished from source repository commit; source/input/result blob IDs match connector records.
- RESULT.md: method and scope.
- BLOCKERS.md: reproduced baseline mutation, evidence boundaries, release decisions and next gates.
- replay.cjs: native replay runner; committed blob matches exact tested local runner.

Do not treat an inherited passing suite, content hash, or synthetic-only mode label as operational authority. The pilot remains partner-led and noncritical, after IP-009 and IP-017 approvals. The appropriate next step is full pinned replay on an authorized local clone and independent review, not merging these drafts or issuing more synthetic economic claims.
