# Publication and reproduction notes

**Snapshot date:** 2026-12-11. The owner explicitly requested publication of the Interdependent Prosperity research collection in Interdependent Earth. Source: the exact IP-043 draft-branch head `8e4cd15a88d74e1d86c4f217ecc9db8b83e6273d`, original subtree `95d2a788f671fa9b560c7c2c051341f1a9eaf395`. Source history and unrelated Perception Lab or commercial components are not imported.

## Inventory

The complete, nontruncated source tree contained 305 regular files in 43 phases. 296 original files (13,320,715 bytes) were transferred with identical Git blob IDs, byte sizes and modes; source and destination staged trees were compared. See [MANIFEST.json](MANIFEST.json) for exact per-file provenance. Nine originals are intentionally excluded: eight IP-015 instrument/assessment files (to keep answer materials separate from public methods) and IP-017/IP-AND-EXIT.md (internal rights-review details). The latter is replaced with a public governance and exit summary, clearly not byte-identical. The phase index, synthesis, publication notes, manifest and verifier are new. The original historical README and reports are not retrospectively edited. Their internal commit references may not be accessible from this repository; some earlier replay instructions require the original Git history, and the IP-015 assessment is not publicly replayable.

A bounded content screen was applied to copied files for common credential/private-key patterns, email addresses, local user paths and unrelated private-core repository references; the founding documents were inspected separately. This is not a comprehensive security, privacy, chain-of-title or legal audit. The collection contains fictional cases and selected, explicitly qualified public-source factual transcriptions and literature references, not actual participant records, production credentials, copied private commercial code or complete third-party datasets. Data and literature sources retain their original qualifications; redistribution and attribution terms still require independent review where applicable. No new software or documentation license granted. See [licensing status](../../LICENSES.md).

## Start here

- [Index of all 43 phases](INDEX.md)
- [Integrated synthesis](SYNTHESIS.md)
- [Original foundation](README.md)
- [Latest workspace](IP-043/README.md)
- [Equal-information manual comparator](IP-039/WORKSHEET.md)

## Reproduction

Preserve exact bytes, including line endings (Git blob hashes include raw bytes). For integrity checking from repository root with Python 3.10+:

```sh
python research/interdependent-prosperity/verify_import.py
```

The verifier checks every imported original against the retained manifest, not claims, signatures, trust, or newer wrapper files. An altered checkout may fail; do not edit retained originals to make a replay pass.

From a reviewed, trusted local checkout, Node.js 22.16.0 was the tested runtime for later native SQLite code. The application runs only a fictional single-operator demonstration. Do not enter real records or expose the server to a network.

```sh
cd research/interdependent-prosperity
node --no-warnings IP-043/app.cjs 8787
```

Open http://127.0.0.1:8787. Follow IP-043's README for historical restoration. The editable session is temporary and signing keys are not restored. At capacity stop; migration is not implemented.

Selected retained qualification suites:

```sh
node --no-warnings IP-036/qualify.cjs
node --no-warnings IP-037/test.cjs
node --no-warnings IP-042/test.cjs
node --no-warnings IP-043/test.cjs
```

Compare their output with corresponding retained receipts and reports. This publication verifies file identity, not a new execution of all research. IP-018's original Git-commit-dependent replay and IP-032's legacy delegated replay are historical, not qualified against the public repository; IP-015's excluded files also prevent full replay. The original Linux qualifications and blocked graphical tests remain explicit. No actual human usability, empirical economic benefit, deployment approval or global material feasibility claim.

## Public contribution boundary

Preserve hypotheses, source dates, negative findings, explicit unknowns, and synthetic-vs-observed labels. Propose corrections as new commits or reports. No unapproved human research, real transactions, private datasets or implied institutional/spiritual endorsement. Existing project governance and independent legal/ethical/rights gates remain.
