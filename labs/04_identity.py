from urllib.parse import quote

from rdflib import RDFS, Graph, Literal, URIRef
from rdflib.compare import isomorphic

from common import EX, facts


def key(system, local_id):
    return URIRef(str(EX) + quote(system, safe="") + "/" + quote(local_id, safe=""))


g = facts()
crm, billing = key("crm", "42"), key("billing", "42")
for account in (crm, billing):
    g.add((account, RDFS.label, Literal("North")))
g.set((crm, RDFS.label, Literal("North Ltd")))
copy = Graph().parse(data=g.serialize(format="turtle"), format="turtle")
assert isomorphic(g, copy) and crm != billing
assert str(copy.value(billing, RDFS.label)) == "North"
for account in (crm, billing):
    print(account, copy.value(account, RDFS.label))
