import networkx as nx

from common import projection

g = projection()
g.add_edge("eligibility", "privatePlan")
g.add_edge("privatePlan", "publicReport")
visible = {"eligibility", "eligibleTotal", "board", "forecast", "publicReport"}
# Local teaching policy. Both endpoints and the entire path must be visible.
after = nx.descendants(g, "eligibility") & visible
before = nx.descendants(g.subgraph(visible), "eligibility")
assert after - before == {"publicReport"}
assert before == {"board", "forecast", "eligibleTotal"}
print("Visible routes reach", sorted(before))
print("Extra endpoints if filtered too late", len(after - before))
