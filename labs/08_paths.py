import networkx as nx

from common import facts, impact, projection

g = projection()
g.add_edge("eligibility", "eligibleTotal", kind="filters", evidence="manual review")
print("Evidence records", g.number_of_edges("eligibility", "eligibleTotal"))
simple = nx.DiGraph(g)
targets = {d for d, _ in impact(facts())}
found = nx.descendants(simple, "eligibility") & {"board", "forecast", "ops"}
assert found == targets == {"board", "forecast"}
for name in sorted(found):
    print(" → ".join(nx.shortest_path(simple, "eligibility", name)))
assert len(list(nx.all_simple_paths(simple, "eligibility", "board"))) == 2
