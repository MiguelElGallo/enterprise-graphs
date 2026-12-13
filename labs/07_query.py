from common import EX, facts, impact

g = facts()
rows = impact(g)
print("Dashboard and metric owner", rows)
assert rows == [("board", "finance"), ("forecast", "finance")]
g.remove((EX.eligibility, EX.filters, EX.eligibleTotal))
assert impact(g) == []
print("Without the filter edge the query finds no matches. Coverage is unknown.")
