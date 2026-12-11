"""Explicit-unit stock/flow arithmetic; no sustainability certification."""
import math

METRICS = {
    "floor_stock_m2": ("floor_m2_per_person", 1),
    "annual_final_energy_gj": ("final_energy_gj_per_person_year", 1),
    "annual_material_footprint_tonnes": ("material_tonnes_per_person_year", 1),
    "annual_direct_household_water_m3": ("household_water_l_per_person_day", 365 / 1000),
    "annual_motorized_passenger_km": ("motorized_passenger_km_per_person_year", 1),
}


def nonnegative(value, field):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{field}: expected a finite nonnegative number")
    try:
        valid = math.isfinite(value) and value >= 0
    except OverflowError:
        valid = False
    if not valid:
        raise ValueError(f"{field}: expected a finite nonnegative number")
    return value


def identifier(value, field):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{field}: expected a nonempty string")
    return value


def compute(scenario):
    if not isinstance(scenario, dict):
        raise ValueError("scenario: expected object")
    if set(scenario) != {"scenario_id", "input_status", "regions"}:
        raise ValueError("scenario: requires exactly scenario_id, input_status, regions")
    scenario_id = identifier(scenario["scenario_id"], "scenario_id")
    if scenario["input_status"] != "illustrative_assumptions_not_observations":
        raise ValueError("v0.1 accepts illustrative assumptions only")
    regions = scenario["regions"]
    if not isinstance(regions, list) or not regions:
        raise ValueError("regions: expected nonempty list")
    seen, rows = set(), []
    expected = {"id", "population"} | {v[0] for v in METRICS.values()}
    for region in regions:
        if not isinstance(region, dict) or not expected <= set(region) or set(region) - expected - {"illustrative_caps"}:
            raise ValueError("region: missing or unknown fields")
        rid = identifier(region["id"], "id")
        if rid in seen:
            raise ValueError(f"duplicate region: {rid}")
        seen.add(rid)
        n = region["population"]
        if isinstance(n, bool) or not isinstance(n, int) or n <= 0:
            raise ValueError("population: positive integer required")
        nonnegative(n, "population")
        values = {}
        for metric, (field, factor) in METRICS.items():
            v = nonnegative(region[field], field)
            try:
                result = n * v * factor
            except OverflowError as exc:
                raise ValueError(f"{metric}: overflow") from exc
            values[metric] = nonnegative(result, metric)
        caps = region.get("illustrative_caps", {})
        if not isinstance(caps, dict) or set(caps) - set(METRICS):
            raise ValueError("illustrative_caps: use recognized output metric names and units")
        comparisons = {}
        for metric, raw_cap in caps.items():
            cap = nonnegative(raw_cap, metric + " cap")
            comparisons[metric] = {"cap": cap, "requirement": values[metric], "comparison": "at_or_below" if values[metric] <= cap else "above"}
        rows.append({"id": rid, "population": n, "requirements": values, "illustrative_cap_comparisons": comparisons})
    totals = {metric: nonnegative(sum(r["requirements"][metric] for r in rows), metric) for metric in METRICS}
    return {"scenario_id": scenario_id, "input_status": scenario["input_status"], "feasibility_status": "not_assessed", "days_per_model_year": 365, "population": nonnegative(sum(r["population"] for r in rows), "population"), "regions": rows, "totals": totals}
