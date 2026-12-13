"""Build a review packet. A missing dependency must never signal automatic approval."""

import json
from pathlib import Path

import duckdb
from pyshacl import validate
from rdflib import Graph

from common import EX, facts, impact

with duckdb.connect() as db:
    old, new = db.execute(Path("labs/01_filter.sql").read_text()).fetchall()
assert old[1] == new[1] and new[2] - old[2] == -400
shapes = Graph().parse("labs/06_owner.ttl")


def review(g):
    if not validate(g, shacl_graph=shapes, inference="none")[0]:
        return {"status": "hold for missing or invalid ownership"}
    pairs = impact(g)
    if not pairs:
        return {"status": "hold for missing impact evidence"}
    return {
        "status": "request review",
        "delta_eur": new[2] - old[2],
        "scope": "synthetic v1 to v2",
        "metric": "eligibleTotal",
        "metric_owners": sorted({t for _, t in pairs}),
        "dashboards": sorted({d for d, _ in pairs}),
        "evidence": ["labs/01_filter.sql", "data/edges.csv", "labs/07_impact.rq"],
    }


g = facts()
packet = review(g)
assert packet["dashboards"] == ["board", "forecast"] and packet["metric_owners"] == [
    "finance"
]
print(json.dumps(packet, indent=2))
for edge in [
    (EX.eligibility, EX.filters, EX.eligibleTotal),
    (EX.eligibleTotal, EX.ownedBy, EX.finance),
]:
    g = facts()
    g.remove(edge)
    status = review(g)["status"]
    assert status.startswith("hold")
    print(status)
