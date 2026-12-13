export default {
  module: "Enterprise decisions",
  title: "Visible paths",
  question: "Can a public report reveal a private connection?",
  concept:
    "A traversal policy specifies which relationships a reader may follow. In this example every node on a reported path must be visible to that reader. Filtering only the final results can reveal a connection that relies on a hidden intermediate step. All data here is fictional and delivered to your browser.",
  path: ["Rule", "feeds", "Hidden plan", "feeds", "Report"],
  predict:
    "The report itself is visible. Its only route passes through a private plan. Will an endpoint-only filter return it?",
  tables: ["edges", "allowed"],
  setup: `CREATE TEMP TABLE edges AS FROM (VALUES
 ('rule','metric'), ('metric','board'),
 ('rule','plan'), ('plan','report')) t(src,dst);
CREATE TEMP TABLE allowed AS FROM (VALUES
 ('rule'),('metric'),('board'),('report')) t(node);`,
  query: `SELECT b.dst AS endpoint
FROM edges a JOIN edges b ON a.dst = b.src
WHERE a.src = 'rule'
  AND b.dst IN (SELECT node FROM allowed)
ORDER BY endpoint;`,
  expected: [["board"], ["report"]],
  walkthrough:
    "Think of a.src as the start, a.dst and b.src as the same middle node, and b.dst as the endpoint. IN asks whether a node is present in the visibility list. Trace the two possible paths and check each of these three positions against that list.",
  explain:
    "The start is known to be allowed and both endpoints pass. The query failed to check the intermediate node. The extra endpoint implies a connection through the hidden plan.",
  task: "Also check that a.dst, the intermediate node, is in the allowed set. Keep the existing endpoint test.",
  change: ["ORDER BY", "  AND a.dst IN (SELECT node FROM allowed)\nORDER BY"],
  answer: [["board"]],
  why: "Only the board has a visible route. For longer paths apply the policy at each hop and include edge permissions. A browser demo cannot enforce production authorization. Apply real policies before data reaches the client.",
  read: [
    [
      "Neo4j · Traversal and read privileges",
      "https://neo4j.com/docs/operations-manual/current/authentication-authorization/privileges-reads/",
    ],
    [
      "Databricks · Lineage visibility",
      "https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-lineage",
    ],
  ],
  lab: "labs/14_scope.py",
};
