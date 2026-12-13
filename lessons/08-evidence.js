export default {
  module: "Modeling meaning",
  title: "Property graphs",
  question: "Do two sources mean two dependencies?",
  concept:
    "A property graph stores nodes and relationships with attributes such as a source or timestamp. Parallel edges connect the same endpoints more than once. We can keep both observations for audit, then project a simpler graph for a specific question. A projection selects which relationships and attributes count.",
  path: ["Rule", "filters", "Metric", "feeds", "Board"],
  predict:
    "A parser and a reviewer recorded the same filter. How many rows will the join produce for the route from rule to board?",
  tables: ["edges"],
  setup: `CREATE TEMP TABLE edges AS FROM (VALUES
 ('rule','filters','metric','parser'),
 ('rule','filters','metric','reviewer'),
 ('metric','feeds','board','catalog')) t(src,kind,dst,evidence);`,
  query: `SELECT a.src, b.dst, count(*) AS routes
FROM edges a JOIN edges b ON a.dst = b.src
WHERE a.kind = 'filters' AND b.kind = 'feeds'
GROUP BY a.src, b.dst;`,
  expected: [["rule", "board", 2]],
  walkthrough:
    "Read a and b as two copies of the edge table. The first edge ends where the second begins. The WHERE clause fixes their order to filters followed by feeds. Grouping by the first source and last destination collects candidate walks between the same endpoints. The count determines whether parallel evidence should matter.",
  explain:
    "Each observation joins to the same downstream edge. Two evidence-backed walks use the same intermediate node. The business question is about distinct routes through metrics, so decide which identity should be counted.",
  task: "Count distinct intermediate metrics with count(DISTINCT a.dst). Leave the underlying evidence rows intact.",
  change: ["count(*)", "count(DISTINCT a.dst)"],
  answer: [["rule", "board", 1]],
  why: "There is one distinct intermediate metric. This shortcut works for these two-hop paths. Longer paths require a definition of route identity that accounts for all intermediate nodes or edges.",
  read: [
    [
      "Neo4j · Property graph concepts",
      "https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/",
    ],
    [
      "NetworkX · Parallel edges",
      "https://networkx.org/documentation/stable/reference/classes/multidigraph.html",
    ],
  ],
  lab: "labs/08_paths.py",
};
