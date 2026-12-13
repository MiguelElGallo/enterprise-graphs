export default {
  module: "Enterprise decisions",
  title: "Scale and fan-out",
  question: "How much work is three hops?",
  concept:
    "Fan-out is the number of outgoing edges from a node. In a chain, each step can add just one new node. A star has a hub with many neighbors. A binary tree can double the frontier at each step. This experiment builds three directed trees with exactly the same number of edges and starts at their roots.",
  path: ["Root", "2 links", "2 children", "4 links", "4 leaves"],
  predict:
    "Each tree has 10,000 edges. Which shape will reach the most nodes within three hops? Does increasing depth help every shape?",
  tables: ["edges"],
  setup: `CREATE TEMP TABLE edges AS
SELECT 'chain' AS shape, i-1 AS src, i AS dst FROM range(1,10001) t(i)
UNION ALL SELECT 'binary', (i-1)//2, i FROM range(1,10001) t(i)
UNION ALL SELECT 'star', 0, i FROM range(1,10001) t(i);`,
  query: `WITH RECURSIVE walk(shape,node,depth) AS (
  SELECT DISTINCT shape, 0::BIGINT, 0 FROM edges
  UNION ALL
  SELECT w.shape, e.dst, w.depth + 1
  FROM walk w JOIN edges e
    ON w.shape = e.shape AND w.node = e.src
  WHERE w.depth < 3
)
SELECT shape, count(*) AS reached
FROM walk WHERE depth > 0
GROUP BY shape ORDER BY shape;`,
  expected: [
    ["binary", 14],
    ["chain", 3],
    ["star", 10000],
  ],
  walkthrough:
    "Open View setup SQL to see how each parent is generated. Integer division by two creates the binary tree. The recursive part adds one to the depth of every child. Nodes at the maximum depth enter the result but do not produce another generation. The final filter removes the three roots.",
  explain:
    "The binary tree adds 2 + 4 + 8 nodes, the chain adds 3 and the star reaches all 10,000 in one step. Every destination here has one route from the root, so counting walks counts nodes. General graphs need deduplication and cycle handling.",
  task: "Increase the maximum depth from three to four. Work out how many additional nodes the binary tree should reach.",
  change: ["w.depth < 3", "w.depth < 4"],
  answer: [
    ["binary", 30],
    ["chain", 4],
    ["star", 10000],
  ],
  why: "The fourth level adds 16 binary-tree nodes. The star has no more children. Elapsed time in this browser includes setup and result transfer. Use the companion million-edge lab for repeated query timings.",
  read: [
    ["LDBC · Benchmark workloads", "https://ldbcouncil.org/benchmarks/snb/"],
    [
      "DuckDB · Recursive graph queries",
      "https://duckdb.org/docs/lts/sql/query_syntax/with",
    ],
  ],
  lab: "labs/15_scale.py",
};
