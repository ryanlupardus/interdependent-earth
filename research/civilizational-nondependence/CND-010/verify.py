"""CND-010 independent finite-policy checker; Python standard library only."""
from functools import lru_cache
from itertools import product
from collections import Counter

# State = (need_a, need_b, decline_a, decline_b).
W = tuple(product(range(2), repeat=4))
DESIGNS = {
    "legacy": ((1, 1, 0), (1, 0, 1), (3, 1, 1)),
    "universal": ((2, 1, 1),),
}


def count_vectors(actions):
    @lru_cache(None)
    def visit(states, remaining):
        ordinary = sum(W[i][2:] == (0, 0) for i in states)
        result = Counter()
        # Vector = normal cost sum, normal questions sum, worst cost,
        # worst question count. Count trees, not distinct vectors.
        for cost, flex_a, flex_b in actions:
            if all(W[i][0] <= flex_a and W[i][1] <= flex_b for i in states):
                result[cost * ordinary, 0, cost, 0] += 1
        for q in remaining:
            groups = tuple(tuple(i for i in states if (2 if W[i][q+2] else W[i][q]) == v) for v in range(3))
            sub = tuple(visit(g, tuple(j for j in remaining if j != q)) for g in groups)
            for a, b, c in product(*sub):
                vector = (a[0]+b[0]+c[0], ordinary+a[1]+b[1]+c[1],
                          max(a[2],b[2],c[2]), 1+max(a[3],b[3],c[3]))
                result[vector] += sub[0][a]*sub[1][b]*sub[2][c]
        return result
    return visit(tuple(range(len(W))), (0,1))


def nondominated(vectors):
    return sorted(x for x in vectors if not any(x != y and all(a <= b for a,b in zip(y,x)) for y in vectors))


if __name__ == "__main__":
    import json
    from pathlib import Path
    expected = {"legacy": (253, [(6,6,3,2), (8,4,3,1), (12,0,3,0)]),
                "universal": (17, [(8,0,2,0)])}
    path = Path(__file__).with_name("results.json")
    retained = json.loads(path.read_text()) if path.exists() else None
    for name, actions in DESIGNS.items():
        c = count_vectors(actions)
        observed = (sum(c.values()), nondominated(c))
        assert observed == expected[name], (name, observed)
        if retained is not None:
            r = retained["result"][name]
            assert r["trees"] == observed[0]
            assert sorted(tuple(x[k] for k in ("cost4","query4","maxCost","maxRequests")) for x in r["front"]) == observed[1]
            for cap in r["caps"]:
                feasible = [v[1] for v in c if v[0] <= cap["cost4"] and v[2] <= cap["maxCost"]]
                assert (min(feasible) if feasible else None) == cap["minimumQuery4"]
        print(name, "trees", observed[0], "frontier", observed[1])
    print("retained comparison:", "passed" if retained is not None else "not run (no adjacent results.json)")
