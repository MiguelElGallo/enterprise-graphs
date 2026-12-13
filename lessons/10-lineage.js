export default {
  module: "Platform evidence",
  title: "Column lineage",
  question: "Which inputs disappear from a value-only map?",
  concept:
    "Column lineage links an output field to the fields that affected it. OpenLineage calls a value contribution DIRECT. An INDIRECT input can control selection, grouping or ordering. This table flattens a small example of the column lineage facet, a structured piece of metadata attached to an output dataset.",
  path: ["Eligibility", "filters", "Orders", "sum", "Total"],
  predict:
    "One field supplies euros. A second field filters the accounts. How many fields will the value-only query find?",
  tables: ["lineage"],
  setup: `CREATE TEMP TABLE lineage AS FROM (VALUES
 ('orders.eur','DIRECT','AGGREGATION','eligible'),
 ('crm.allowed','INDIRECT','FILTER','eligible'),
 ('orders.eur','DIRECT','AGGREGATION','gross'))
 t(field,influence,operation,metric);`,
  query: `SELECT field, operation, metric
FROM lineage
WHERE metric = 'eligible'
  AND influence = 'DIRECT'
ORDER BY field;`,
  expected: [["orders.eur", "AGGREGATION", "eligible"]],
  walkthrough:
    "The first condition restricts the question to one output metric. The second condition narrows the kind of influence. Change only that second condition to separate a change in evidence coverage from a change in the metric being investigated.",
  explain:
    "The amount is visible, but the account filter from lesson 1 disappeared. A value-only map answers where the money came from. A change review also needs to know what controlled the membership.",
  task: "Remove the influence restriction while keeping the metric filter. Return both contributors to eligible.",
  change: ["  AND influence = 'DIRECT'\n", ""],
  answer: [
    ["crm.allowed", "FILTER", "eligible"],
    ["orders.eur", "AGGREGATION", "eligible"],
  ],
  why: "The filter is visible because this synthetic producer recorded it. A format can describe more than an integration captures. Before relying on coverage, compare the export to a known transformation.",
  read: [
    [
      "OpenLineage · Column transformations",
      "https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/",
    ],
    [
      "Snowflake · Filter and join limitations",
      "https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage",
    ],
  ],
  lab: "labs/10_indirect.py",
};
