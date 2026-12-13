export default {
  module: "Modeling meaning",
  title: "Ontology inference",
  question: "What can we infer from one recorded fact?",
  concept:
    "An ontology describes classes of things, their relationships and rules for interpreting them. Inference applies those rules to known facts. A subproperty is a more specific relationship. If filters is a subproperty of influences, every filter is an influence. An inverse property expresses the same relationship in the opposite direction.",
  path: ["Rule", "filters", "Metric", "feeds", "Report"],
  predict:
    "Only one filter fact is stored. Which more general statement follows if we join it to the property rule?",
  tables: ["facts", "rules"],
  setup: `CREATE TEMP TABLE facts AS FROM (VALUES
 ('rule','filters','metric')) t(src,pred,dst);
CREATE TEMP TABLE rules AS FROM (VALUES
 ('filters','influences','dependsOn')) t(specific,general,inverse);`,
  query: `WITH derived AS (
  SELECT src, general, dst, inverse
  FROM facts JOIN rules ON pred = specific
)
SELECT src, general AS relation, dst
FROM derived;`,
  expected: [["rule", "influences", "metric"]],
  walkthrough:
    "The WITH block gives a temporary name to a query result. The join matches the recorded predicate to the specific property in the rules table. For each match, it carries the subject and object forward with the more general predicate and its inverse. The final SELECT decides which statement to display.",
  explain:
    "The triple rule influences metric follows even though nobody entered that exact fact. The join implements one implication. It cannot infer that every influence is a filter. This SQL exercise models two OWL rules. The companion runs an OWL RL reasoner.",
  task: "Return just the inverse statement. Swap src and dst in the final SELECT and select inverse as the relationship.",
  change: [
    "src, general AS relation, dst",
    "dst AS src, inverse AS relation, src AS dst",
  ],
  answer: [["metric", "dependsOn", "rule"]],
  why: "The metric depends on the rule. Swapping the direction without changing the predicate would make a different claim. A longer route to the report would need another query or an explicit rule.",
  read: [
    ["W3C · RDF Schema subproperties", "https://www.w3.org/TR/rdf-schema/"],
    ["W3C · OWL 2 Primer", "https://www.w3.org/TR/owl2-primer/"],
    ["W3C · OWL 2 RL profile", "https://www.w3.org/TR/owl2-profiles/"],
  ],
  lab: "labs/05_infer.py",
};
