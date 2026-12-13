export default {
  module: "Graph foundations",
  title: "Filter dependencies",
  question: "Why did sales fall when no orders changed?",
  concept:
    "An input can change a number in two ways. It can supply a value, like the price of an order, or decide which rows count. That second relationship is a filter dependency. A lineage graph maps both kinds of influence so a team can trace a surprising result back to its source.",
  path: ["Eligibility", "filters", "Order value", "feeds", "Board report"],
  predict:
    "Three orders total €1,250. In v1, accounts A and B qualify. In v2, only A qualifies. Which total will stay the same?",
  setup: `CREATE TEMP TABLE orders AS FROM (VALUES
  ('A',600), ('B',400), ('C',250)) t(account,eur);
CREATE TEMP TABLE eligibility AS FROM (VALUES
  ('v1','A'), ('v1','B'), ('v2','A')) t(revision,account);`,
  tables: ["orders", "eligibility"],
  query: `SELECT revision,
       sum(eur) AS all_eur,
       sum(eur) FILTER (WHERE EXISTS (
         SELECT 1 FROM eligibility e
         WHERE e.revision = r.revision
           AND e.account = o.account
       )) AS eligible_eur
FROM orders o
CROSS JOIN (VALUES ('v1'), ('v2')) r(revision)
GROUP BY revision
ORDER BY revision;`,
  expected: [
    ["v1", 1250, 1000],
    ["v2", 1250, 600],
  ],
  walkthrough:
    "Read FROM first. The three orders pair with two rule versions to give six candidate rows. The letters o, r and e are short table names. GROUP BY splits the six rows by revision. Within each group, the first sum sees every order. The second sum includes an order only when the inner SELECT finds its account under that revision.",
  explain:
    "CROSS JOIN evaluates every order under both rules. EXISTS asks whether a matching membership exists, so duplicate memberships cannot multiply an order. FILTER applies only to the second sum. B’s €400 order still exists, but it no longer qualifies in v2.",
  task: "Include C in the eligible sum for both revisions. In the FILTER condition, add an OR after the closing parenthesis of EXISTS. Keep both totals in your result.",
  change: [
    "       )) AS eligible_eur",
    "       ) OR o.account = 'C') AS eligible_eur",
  ],
  answer: [
    ["v1", 1250, 1250],
    ["v2", 1250, 850],
  ],
  why: "C contributes €250 in both revisions. The gap stays at €400. The new rule changes the level of the metric without changing the size of the drop.",
  read: [
    [
      "DuckDB · FILTER on aggregates",
      "https://duckdb.org/docs/stable/sql/query_syntax/filter",
    ],
    [
      "Snowflake · Lineage limitations",
      "https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage",
    ],
    [
      "OpenLineage · Indirect inputs",
      "https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/",
    ],
  ],
  lab: "labs/01_filter.sql",
};
