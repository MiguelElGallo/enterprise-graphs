export default {
  module: "Graph foundations",
  title: "Directed paths",
  question: "How many reports depend on one change?",
  concept:
    "A graph has nodes, the things you care about, and edges, the relationships between them. A directed edge points from one node to another. Following a chain of edges is called traversal. Here each hop follows an influence from input to output. A path is one possible route. Several routes can reach the same report.",
  path: ["Rule", "filters", "Metric", "feeds", "Board"],
  predict:
    "The board gets a direct feed and a second feed through Forecast. How many routes reach it? How many reports need a warning?",
  tables: ["edges"],
  setup: `CREATE TEMP TABLE edges AS FROM (VALUES
 ('rule','filters','metric'),
 ('metric','feeds','board'),
 ('metric','feeds','forecast'),
 ('forecast','feeds','board'),
 ('board','feeds','forecast'),
 ('metric','ownedBy','finance')) t(src,kind,dst);`,
  query: `WITH RECURSIVE walk(node, route) AS (
  SELECT 'rule', ['rule']
  UNION ALL
  SELECT dst, list_append(route, dst)
  FROM walk JOIN edges ON node = src
  WHERE kind IN ('filters','feeds')
    AND NOT list_contains(route, dst)
)
SELECT node, min(len(route)-1) AS hops,
       count(*) AS paths
FROM walk WHERE len(route) > 1
GROUP BY node ORDER BY hops, node;`,
  expected: [
    ["metric", 1, 1],
    ["board", 2, 2],
    ["forecast", 2, 2],
  ],
  walkthrough:
    "Read the two parts of walk separately. Start with the one-element list [rule]. Join the last node to the next edge and append its destination to the list. If the destination is already on this path, skip it. The length of a route counts nodes, so subtract one to get hops. Taking the minimum gives the shortest route to each node.",
  explain:
    "The first SELECT sets the starting node. Each recursive step extends a path by one edge. The list remembers visited nodes on that path, stopping the board–forecast cycle. Two reports need a warning. Counting all four routes to those reports would duplicate the work.",
  task: "Follow the ownership edge too. Add ownedBy to the allowed kinds. Keep the cycle guard and find the additional endpoint.",
  change: ["'filters','feeds'", "'filters','feeds','ownedBy'"],
  answer: [
    ["metric", 1, 1],
    ["board", 2, 2],
    ["finance", 2, 1],
    ["forecast", 2, 2],
  ],
  why: "Finance appears because it owns the metric. It is a team, so adding it to a count of affected reports would mix two different questions.",
  read: [
    [
      "DuckDB · Recursive graph traversal",
      "https://duckdb.org/docs/lts/sql/query_syntax/with",
    ],
    [
      "NetworkX · Directed shortest paths",
      "https://networkx.org/documentation/stable/reference/algorithms/shortest_paths.html",
    ],
  ],
  lab: "labs/02_walk.sql",
};
