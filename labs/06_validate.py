from pyshacl import validate
from rdflib import SH, Graph

from common import EX, facts

shapes = Graph().parse("labs/06_owner.ttl")
g = facts()
for owners, expected in [
    ([], False),
    ([EX.finance, EX.ops], False),
    ([EX.ops], False),
    ([EX.finance], True),
]:
    g.remove((EX.eligibleTotal, EX.ownedBy, None))
    for owner in owners:
        g.add((EX.eligibleTotal, EX.ownedBy, owner))
    ok, report, _ = validate(g, shacl_graph=shapes, inference="none")
    issues = sorted(
        str(x).split("#")[-1]
        for x in report.objects(None, SH.sourceConstraintComponent)
    )
    print([g.qname(x) for x in owners], issues or "valid")
    assert ok == expected
    if not ok:
        assert set(report.objects(None, SH.focusNode)) == {EX.eligibleTotal}
