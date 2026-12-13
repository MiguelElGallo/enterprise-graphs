from rdflib import Graph, Namespace

from common import records

s = Namespace("https://example.org/supply/")
g = Graph()
for row in records("supply"):
    g.add((s[row["src"]], s[row["kind"]], s[row["dst"]]))
query = """PREFIX s: <https://example.org/supply/>
SELECT ?parcel (COUNT(DISTINCT ?kit) AS ?kits) WHERE {
  s:Mill7 s:supplies/s:componentOf ?kit .
  ?kit s:shippedIn ?parcel .
} GROUP BY ?parcel"""
result = [(str(p).split("/")[-1], int(count)) for p, count in g.query(query)]
print("Parcel, distinct kits", result)
assert result == [("Parcel1", 2)]
# Sharing a depot does not imply sharing a component.
assert (s.Kit3, s.storedIn, s.Depot) in g and (s.Kit1, s.storedIn, s.Depot) in g
