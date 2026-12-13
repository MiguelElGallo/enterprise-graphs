export default {
  module: "Modeling meaning",
  title: "SPARQL paths",
  question: "Which dashboards use a filtered metric?",
  concept:
    "SPARQL matches patterns in RDF graphs. A property path links two endpoints through one or more predicates. In SPARQL, feeds+ means follow at least one feeds edge. Here recursive SQL implements that reachability test. A separate join retrieves the metric owner, who can explain the filter.",
  path: ["Rule", "filters", "Metric", "feeds+", "Dashboard"],
  predict:
    "The board has two routes from eligible. Will the result contain two board rows? What happens to the operations report?",
  tables: ["inputs", "feeds", "owners"],
  setup: `CREATE TEMP TABLE inputs AS FROM (VALUES
 ('rule','eligible'),('amount','eligible'),('amount','gross')) t(field,metric);
CREATE TEMP TABLE feeds AS FROM (VALUES
 ('eligible','board'),('eligible','forecast'),
 ('forecast','board'),('gross','ops')) t(src,dst);
CREATE TEMP TABLE owners AS FROM (VALUES
 ('eligible','Finance'),('gross','Sales')) t(metric,team);`,
  query: `WITH RECURSIVE reach(metric, report) AS (
  SELECT metric, dst FROM inputs
  JOIN feeds ON metric = src
  WHERE field = 'rule'
  UNION
  SELECT metric, dst FROM reach
  JOIN feeds ON report = src
)
SELECT report, team
FROM reach JOIN owners USING (metric)
ORDER BY report;`,
  expected: [
    ["board", "Finance"],
    ["forecast", "Finance"],
  ],
  walkthrough:
    "The first SELECT finds one-hop reports and remembers which metric led there. In the second SELECT, each report becomes a possible source for the next edge. The UNION keeps previously unseen pairs. Once no new pairs appear, the query stops and looks up the team for each original metric.",
  explain:
    "UNION deduplicates metric and report pairs as traversal proceeds. Board appears once. Ops depends on gross, which has no rule input. The SPARQL companion query uses DISTINCT and a property path to answer the corresponding question.",
  task: "Start from amount instead of rule. Predict the additional dashboard and its metric owner.",
  change: ["'rule'", "'amount'"],
  answer: [
    ["board", "Finance"],
    ["forecast", "Finance"],
    ["ops", "Sales"],
  ],
  why: "Amount supplies both metrics, so the set expands to include ops. A missing owner would also remove a row in this inner join. Use a left join when unknown ownership needs to remain visible.",
  read: [
    [
      "W3C · SPARQL property paths",
      "https://www.w3.org/TR/sparql11-query/#propertypaths",
    ],
    [
      "DuckDB · Recursive queries",
      "https://duckdb.org/docs/lts/sql/query_syntax/with",
    ],
  ],
  lab: "labs/07_impact.rq",
};
