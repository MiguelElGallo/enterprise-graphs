import json
from pathlib import Path

from common import records

facet = json.loads(Path("data/columnLineage_excerpt.json").read_text())
# This fixture has one transformation per input. Reject unsupported cases.
mapping = {
    ("DIRECT", "AGGREGATION"): "providesValue",
    ("INDIRECT", "FILTER"): "filters",
}
edges = set()
for dst, field in facet["fields"].items():
    for item in field["inputFields"]:
        [t] = item["transformations"]
        kind = mapping[t["type"], t["subtype"]]
        print(item["namespace"], item["name"], item["field"], kind, dst)
        edges.add((item["field"], kind, dst))
assert edges == {
    (r["src"], r["kind"], r["dst"]) for r in records() if r["dst"] == "eligibleTotal"
}
