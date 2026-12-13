export default {
  module: "Modeling meaning",
  title: "Shape validation",
  question: "Can a metric pass review without an owner?",
  concept:
    "Inference derives more knowledge. Validation asks whether the records we have satisfy a requirement. SHACL describes these requirements as shapes. Our shape targets every metric and requires exactly one owner of type Team. An absent owner fails this local check even though the organization may know the owner elsewhere.",
  path: ["Metric", "owned by", "One team", "passes", "Review"],
  predict:
    "One metric has zero owners, one has two and one points to a dashboard. Which problems will a count alone detect?",
  tables: ["metrics", "owners"],
  setup: `CREATE TEMP TABLE metrics AS FROM (VALUES
 ('eligible'),('gross'),('returns'),('tax')) t(metric);
CREATE TEMP TABLE owners AS FROM (VALUES
 ('gross','Finance','Team'), ('returns','Ops','Team'),
 ('returns','Sales','Team'),('tax','Board','Dashboard'))
 t(metric,owner,kind);`,
  query: `SELECT metric, count(owner) AS owners,
       count(owner) = 1 AS passes
FROM metrics LEFT JOIN owners USING (metric)
GROUP BY metric
ORDER BY metric;`,
  expected: [
    ["eligible", 0, false],
    ["gross", 1, true],
    ["returns", 2, false],
    ["tax", 1, true],
  ],
  walkthrough:
    "Start with the complete metric list. A LEFT JOIN creates a row with an empty owner for any metric with no matching record. Counting the owner column skips that empty value. Compare the count to one to get a true or false result. In this example an extra class test can check the type of the single matching owner.",
  explain:
    "LEFT JOIN keeps the unowned metric and count(owner) ignores the missing value. The dashboard slips through because the query checks only cardinality, the number of owners. The companion SHACL shape also checks their class.",
  task: "Require exactly one owner and make sure its kind is Team. Add AND min(kind) = 'Team' to the passes expression. With exactly one row, min returns that row’s kind.",
  change: ["= 1 AS passes", "= 1 AND min(kind) = 'Team' AS passes"],
  answer: [
    ["eligible", 0, false],
    ["gross", 1, true],
    ["returns", 2, false],
    ["tax", 1, false],
  ],
  why: "Only gross passes. This SQL check assumes one input row per distinct owner. A production import should deduplicate records and resolve owner types before checking the rule.",
  read: [
    ["W3C · SHACL constraints", "https://www.w3.org/TR/shacl/"],
    [
      "W3C · OWL and incomplete knowledge",
      "https://www.w3.org/TR/owl2-primer/",
    ],
  ],
  lab: "labs/06_owner.ttl",
};
