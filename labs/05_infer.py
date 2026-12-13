from owlrl import DeductiveClosure, OWLRL_Semantics
from rdflib import RDF

from common import EX, facts

g = facts()
claims = [
    (EX.eligibleTotal, RDF.type, EX.Asset),
    (EX.eligibility, EX.influences, EX.eligibleTotal),
    (EX.eligibleTotal, EX.dependsOn, EX.eligibility),
]
assert all(c not in g for c in claims)
DeductiveClosure(OWLRL_Semantics).expand(g)
for claim in claims:
    assert claim in g
    print(*(g.qname(term) for term in claim))
assert (EX.finance, EX.dependsOn, EX.eligibleTotal) not in g
assert (EX.board, EX.dependsOn, EX.eligibility) not in g
