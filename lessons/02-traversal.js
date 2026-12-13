const walk = `WITH RECURSIVE walk(node, route) AS (
  SELECT 'rule', ['rule']
  UNION ALL
  SELECT dst, list_append(route, dst)
  FROM walk JOIN edges ON node = src
  WHERE kind IN ('filters','feeds')
    AND NOT list_contains(route, dst)
)`;
export default {
  module: "Graph foundations",
  title: "Directed paths",
  question: "Which reports need a warning?",
  concept:
    "The eligibility change lowered the board’s metric by €400. Before the next refresh, Finance wants to know which reports could be affected. The same report can receive a number along several routes. Count the reports once, even when the data takes a detour.",
  setup: `CREATE TEMP TABLE edges AS FROM (VALUES
 ('rule','filters','metric'),
 ('metric','feeds','board'),
 ('metric','feeds','forecast'),
 ('forecast','feeds','board'),
 ('board','feeds','forecast'),
 ('metric','ownedBy','finance')) t(src,kind,dst);`,
  tables: ["edges"],
  explore: {
    kind: "routes",
    title: "Walk the reporting graph",
    instruction:
      "Each arrow is one hop. Follow the solid arrows from Rule. Increase the limit until the graph stops changing. Why does it stop?",
    sql:
      walk +
      `
SELECT node, len(route)-1 AS hops,
       array_to_string(route, ' → ') AS path
FROM walk WHERE len(route)>1
ORDER BY hops,node;`,
    notes: [
      [
        "Nodes, edges and hops",
        "A node represents something we track, such as a rule, metric or report. An edge is a relationship with a direction and a name. Following one arrow is a hop. To find what could change downstream, follow the arrows from the rule toward its consumers.",
      ],
      [
        "Why a cycle needs a stopping rule",
        "The two reports feed each other in this teaching example. A simple path visits each node at most once. Keep a separate list of visited nodes for each path. A single shared list could discard a legitimate second route. With no check, the two reports could repeat indefinitely.",
      ],
      [
        "Who belongs on the list?",
        "Board and Forecast are reports. Finance owns the metric. Include the team when asking who can explain the rule, and count only reports when estimating reporting impact.",
      ],
    ],
    check: {
      question:
        "Suppose the Board → Forecast edge disappears. How many routes still end at Forecast?",
      options: [
        [
          "None",
          "The direct Metric → Forecast edge is still present. Try the two-hop view.",
        ],
        [
          "Two",
          "The longer route through Board needed the removed edge. Reverse arrows do not carry the same influence.",
        ],
        [
          "One",
          "Rule → Metric → Forecast survives. Board still has a direct path and a second route through Forecast. The report count remains two.",
        ],
      ],
      correct: 2,
    },
    bridge:
      "Your review list now includes Board and Forecast. Both reports say “Sales”. Before warning the owners, check whether those labels refer to the same measure.",
  },
  predict:
    "The graph includes an ownership edge. Will the starter query return Finance when it follows only filters and feeds?",
  query:
    walk +
    `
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
    "Start with a list containing only rule. Each recursive step takes the current node, joins it to the next edge’s source and appends the destination. list_contains rejects a repeated destination on that route. UNION ALL preserves distinct routes to the same node. The outer query counts paths per destination and takes the shortest length in edges.",
  explain:
    "Metric is one hop away. Board and Forecast are each two hops away by the shortest route, with a second route of three hops. Send two report warnings. Finance is absent because the query excludes ownedBy.",
  task: "Add the relationship ownedBy to the allowed kinds to find the team as well. Keep the cycle guard and the three result columns. Which new row appears?",
  change: ["'filters','feeds'", "'filters','feeds','ownedBy'"],
  answer: [
    ["metric", 1, 1],
    ["board", 2, 2],
    ["finance", 2, 1],
    ["forecast", 2, 2],
  ],
  why: "Finance is two hops from the rule through its ownership of the metric. There are now four destinations, including a metric and a team. The number of affected reports is still two.",
  read: [
    [
      "DuckDB · Find the list-based cycle check in graph traversal",
      "https://duckdb.org/docs/lts/sql/query_syntax/with",
    ],
    [
      "NetworkX · Compare directed paths and shortest paths",
      "https://networkx.org/documentation/stable/reference/algorithms/shortest_paths.html",
    ],
  ],
  lab: "labs/02_walk.sql",
};
