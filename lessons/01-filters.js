export default {
  module: "Graph foundations",
  title: "Which stores count?",
  tutorial: "store-report",
  intro:
    "You manage the North region. Your weekly sales report adds up the sales of every store marked North.",
  problem:
    "The Station store belongs to South. Someone put it on the North list by mistake. Let’s fix the list.",
  heading: "This week’s sales",
  action: "Move Station to South",
  undo: "Undo the move",
  idea: "Why did the report change?",
  why: [
    "The table combines two sources. Sales records supply the Sales column. The store list supplies the Region column. You changed only Station’s region.",
    "A dependency is something a report needs to produce its result. The store list is a dependency because it tells the report which stores to count.",
  ],
  explainTitle: "Why does this matter for graphs?",
  explain: [
    "A graph shows connections. Here each arrow points from something the report uses to the report itself.",
    "Imagine drawing only the arrow from sales records. You might spend all morning checking sales. The second arrow gives you another place to look.",
    "Tracing where a result comes from is called data lineage.",
  ],
  howTitle: "How can I investigate a change at work?",
  caution:
    "In this example, Station’s €400 explains the entire drop. In a real report, check the records too. Two other changes could cancel each other out.",
  sqlTitle: "What SQL produced the total?",
  sqlHelp:
    "Each store appears once in each table. JOIN pairs each store with its region by name. WHERE keeps the stores in North. SUM adds their sales. At work, you’d usually match stores by a stable ID.",
  trySql:
    "Run the query for North. Then replace North with South and run it again. Do you get €400 + €250?",
  bridge:
    "North’s total is now correct. Who might still have a copy of the old number?",
  setup: `CREATE TEMP TABLE sales AS FROM (VALUES
  ('Harbor',600), ('Station',400), ('Market',250)
) t(store,euros);
CREATE TEMP TABLE regions AS FROM (VALUES
  ('Harbor','North'), ('Station','North'), ('Market','South')
) t(store,region);`,
  correction: "UPDATE regions SET region = 'South' WHERE store = 'Station';",
  query: `SELECT sum(euros) AS sales_eur
FROM sales
JOIN regions USING (store)
WHERE region = 'North';`,
  check: {
    question: "What would you check next?",
    situation:
      "Next week, Harbor is missing from the North report. You’ve checked Harbor’s sales records. They’re complete and the amounts are correct.",
    options: [
      [
        "Add up Harbor’s sales again",
        "You’ve already checked the amounts. What tells the report which stores belong in North?",
      ],
      [
        "Look up Harbor’s region",
        "Yes. Check whether Harbor is still marked North. A wrong region can leave a store out even when every sale is recorded correctly.",
      ],
    ],
    correct: 1,
  },
  steps: [
    "Choose one report and one time period. Use the same sales records for both calculations.",
    "Find the store list the report used before the change and the list it used afterwards.",
    "Compare the lists by store ID. Which stores joined the region? Which ones left?",
    "Add up sales for the stores that joined. Subtract sales for the stores that left. Compare the difference with the change in the report.",
  ],
  read: [
    [
      "DuckDB · How to join two tables",
      "https://duckdb.org/docs/stable/sql/query_syntax/from",
    ],
    [
      "OpenLineage · How to record a filter as an input",
      "https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/",
    ],
  ],
  lab: "labs/stores.sql",
};
