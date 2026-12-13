-- Run from project root. Add a cycle to exercise the stopping condition.
WITH RECURSIVE edges AS (
    SELECT * FROM read_csv_auto('data/edges.csv')
    UNION ALL SELECT 'board','feeds','forecast'
), walk(node, route) AS (
    SELECT 'eligibility', ['eligibility']
    UNION ALL
    SELECT e.dst, list_append(w.route, e.dst)
    FROM walk w JOIN edges e ON w.node = e.src
    WHERE e.kind IN ('providesValue','filters','feeds')
      AND NOT list_contains(w.route, e.dst)
)
SELECT node, min(len(route)-1) AS hops, count(*) AS simple_paths
FROM walk WHERE len(route)>1 GROUP BY node ORDER BY hops, node;
