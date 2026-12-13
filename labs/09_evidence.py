import json
from pathlib import Path

from rdflib import PROV, Graph

from common import EX

manifest = json.loads(Path("data/manifest_excerpt.json").read_text())
g = Graph().parse("data/run.ttl")
run = g.value(EX.totalSnapshot, PROV.wasGeneratedBy)
declared = set(manifest["parent_map"][str(g.value(EX.totalSnapshot, EX.dbtID))])
observed = {str(g.value(item, EX.dbtID)) for item in g.objects(run, PROV.used)}
print("Both", sorted(declared & observed))
print("Declared only", sorted(declared - observed))
assert declared - observed == {"model.lab.audit_check"} and len(observed) == 2
