import copy
import json
import unittest
from pathlib import Path
from iei.ledger import compute

ROOT = Path(__file__).resolve().parents[1]

class LedgerTests(unittest.TestCase):
    def setUp(self):
        self.s = json.loads((ROOT / "scenarios/global_illustration.json").read_text())
        self.r = self.s["regions"][0]

    def test_known_totals(self):
        self.assertEqual(compute(self.s)["totals"], {
            "floor_stock_m2": 249_000_000_000,
            "annual_final_energy_gj": 332_000_000_000,
            "annual_material_footprint_tonnes": 41_500_000_000,
            "annual_direct_household_water_m3": 302_950_000_000,
            "annual_motorized_passenger_km": 83_000_000_000_000,
        })

    def test_scope(self):
        self.assertEqual(compute(self.s)["feasibility_status"], "not_assessed")

    def test_population_scaling(self):
        old = compute(self.s)["totals"]
        self.r["population"] *= 2
        self.assertEqual(compute(self.s)["totals"], {k: v*2 for k,v in old.items()})

    def test_regional_additivity(self):
        self.r["population"] = 1000
        r2 = copy.deepcopy(self.r)
        r2.update(id="second", population=2000, floor_m2_per_person=20)
        self.s["regions"].append(r2)
        out = compute(self.s)
        self.assertEqual(out["population"], 3000)
        self.assertEqual(out["totals"]["floor_stock_m2"], 70000)
        self.assertEqual(out["totals"]["annual_direct_household_water_m3"], 109500)

    def test_cap_comparisons(self):
        self.r["illustrative_caps"] = {"floor_stock_m2": 249_000_000_000, "annual_final_energy_gj": 1}
        out = compute(self.s)
        c = out["regions"][0]["illustrative_cap_comparisons"]
        self.assertEqual(c["floor_stock_m2"]["comparison"], "at_or_below")
        self.assertEqual(c["annual_final_energy_gj"]["comparison"], "above")
        self.assertEqual(out["feasibility_status"], "not_assessed")

    def test_missing_field(self):
        del self.r["floor_m2_per_person"]
        with self.assertRaises(ValueError): compute(self.s)

    def test_unknown_field(self):
        self.r["energy"] = 10
        with self.assertRaises(ValueError): compute(self.s)

    def test_duplicate_region(self):
        self.s["regions"].append(copy.deepcopy(self.r))
        with self.assertRaises(ValueError): compute(self.s)

    def test_invalid_population(self):
        for v in (0, -1, 1.5, True, "100"):
            with self.subTest(v=v):
                self.r["population"] = v
                with self.assertRaises(ValueError): compute(self.s)

    def test_invalid_number(self):
        for v in (-1, float("inf"), float("nan"), True, "100", None):
            with self.subTest(v=v):
                self.r["household_water_l_per_person_day"] = v
                with self.assertRaises(ValueError): compute(self.s)

    def test_zero_input(self):
        self.r["motorized_passenger_km_per_person_year"] = 0
        self.assertEqual(compute(self.s)["totals"]["annual_motorized_passenger_km"], 0)

    def test_wrong_cap_units(self):
        self.r["illustrative_caps"] = {"water_liters": 100}
        with self.assertRaises(ValueError): compute(self.s)

    def test_empty_regions(self):
        self.s["regions"] = []
        with self.assertRaises(ValueError): compute(self.s)

    def test_unadmitted_data_status(self):
        self.s["input_status"] = "observations"
        with self.assertRaises(ValueError): compute(self.s)

    def test_overflow(self):
        self.r["final_energy_gj_per_person_year"] = 1e308
        with self.assertRaises(ValueError): compute(self.s)

if __name__ == "__main__":
    unittest.main()
