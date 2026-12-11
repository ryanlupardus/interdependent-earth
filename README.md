# Interdependent Earth Initiative

**One Earth. Shared Prosperity.**  
*Human flourishing within planetary limits.*

A public research and engineering initiative of Vajraya Labs, investigating how intelligence, technology and cooperation can expand material security and individual freedom while sustaining the living systems on which humanity depends.

## The question

What standard of material access could every person attain, under explicit physical, ecological and institutional constraints? What changes in infrastructure, ownership, technology and resource coordination would make that possible?

Money is a claim on resources, not a substitute for them. Automation can expand productive capacity, but it cannot repeal finite land, ecological regeneration, energy and material requirements. We begin with physical provisioning rather than assumed future incomes.

## Explore the proposed future

- [Founding statement and principles](VISION.md)
- [Material access vision](docs/MATERIAL_ACCESS.md) — a concrete, revisable service package, not a promise of feasibility.
- [Research canon](RESEARCH_CANON.md) — evidence, reproducibility, uncertainty and human autonomy.
- [Roadmap](ROADMAP.md) — from accounting to independently evaluated local pilots.
- [Initial literature register](research/SOURCES.md) — established work to reuse, not a novelty claim.
- [IEI-001: resource accounting](research/IEI-001.md) — first executable research component.
- [Interactive calculator](docs/index.html) — open locally in a browser; suitable for GitHub Pages once enabled.

## First executable model: Earth Ledger

Python 3.10+; standard library only. From the repository root:

```sh
python -m iei scenarios/global_illustration.json
python -m unittest discover -s tests -v
```

The model computes residential floor-space stock, annual final energy and material footprint, direct household water, and passenger travel, with explicit units and illustrative population assumptions. Optional regional planning caps are compared only in their own units. A cap comparison is not an ecological sustainability verdict.

The [retained example](results/global_illustration.json) is an arithmetic demonstration. The input is **not an empirical dataset**, and the access package has not been shown to be feasible at global scale. The calculator is not a forecast, policy recommendation, entitlement system or deployed platform.

## Research components

| Component | Purpose | Status |
| --- | --- | --- |
| Earth Ledger | Biophysical resource and infrastructure accounting | Initial arithmetic prototype |
| Prosperity Atlas | Evidence on material access, tradeoffs and regional variation | Proposed |
| Human Access Engine | Voluntary access coordination and shared infrastructure | Proposed here; existing work not imported or audited |
| Interdependent Economy | Ownership, financing, incentives and transition pathways | Proposed |

## Contribute

Start with [CONTRIBUTING.md](CONTRIBUTING.md). Corrections, counterexamples, negative findings and replication are welcome. No private or personal data should be contributed without permission. No community or institution is represented as a partner without consent.

**Release status:** v0.1.0 public research draft. No global feasibility, real-world outcomes or partnerships have been established. See [publication checklist](PUBLICATION_CHECKLIST.md).
