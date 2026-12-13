import { orders, totals } from "./order-case.js";
export default {
  module: "Graph foundations",
  title: "Filter dependencies",
  question: "Why did the board’s total fall by €400?",
  concept:
    "Finance sees a drop in eligible order value. Operations says every order is still there. Both teams use the same three orders. Your job is to find which input changed and show why it matters.",
  explore: {
    kind: "orders",
    title: "Follow the money",
    instruction:
      "A filter decides which rows count. Switch from rule v1 to v2 and find the order that drops out. Then test a duplicate and an empty list.",
    sql: `WITH versions(revision) AS (
  VALUES ('v1'), ('v2'), ('duplicate'), ('empty')
), members AS (
  SELECT * FROM eligibility
  UNION ALL SELECT 'duplicate', account FROM eligibility WHERE revision='v1'
  UNION ALL SELECT 'duplicate', 'B'
), detail AS (
  SELECT v.revision, o.account, o.eur,
         count(m.account) AS matches
  FROM versions v CROSS JOIN orders o
  LEFT JOIN members m ON m.revision = v.revision AND m.account = o.account
  GROUP BY ALL
)
SELECT revision, account, eur, matches,
       CASE WHEN matches > 0 THEN eur ELSE 0 END AS contribution,
       sum(eur) OVER w AS gross,
       coalesce(sum(eur) FILTER (WHERE matches > 0) OVER w, 0) AS eligible,
       sum(eur * matches) OVER w AS joined
FROM detail
WINDOW w AS (PARTITION BY revision)
ORDER BY revision, account;`,
    notes: [
      [
        "Where the number comes from",
        "Each row in orders represents one order. Its eur field supplies a value. The eligibility list supplies a yes or no decision for that account. A filter dependency exists when changing that decision can change the result.",
      ],
      [
        "What the graph must record",
        "Lineage is a record of how data contributes to a result. Draw two arrows into eligible order value. Label the one from orders “supplies amount” and the one from eligibility “filters accounts”. A map of amounts alone misses the cause of the drop.",
      ],
    ],
    check: {
      question:
        "Starting with the original v1 and v2, what if C’s order doubles to €500?",
      options: [
        [
          "Both eligible totals rise by €250.",
          "C’s price increased, but it never qualified under either rule. Check its contribution in both revisions.",
        ],
        [
          "Neither eligible total changes.",
          "Gross order value rises to €1,500. C contributes zero to eligible order value in both versions.",
        ],
        [
          "Only v2 rises by €250.",
          "Only A qualifies under v2. A change to C’s price cannot affect that total.",
        ],
      ],
      correct: 1,
    },
    bridge:
      "You can now explain the €400 difference. Next, follow the filter through the reporting graph to find everyone who needs a warning.",
  },
  predict:
    "Now compare the original two versions in SQL. Which column should stay constant?",
  setup: orders,
  tables: ["decisions"],
  query: totals + ";",
  expected: [
    ["v1", 1250, 1000],
    ["v2", 1250, 600],
  ],
  walkthrough:
    "Open View setup SQL to see how decisions is built. CROSS JOIN pairs each order with each revision. EXISTS asks whether at least one membership row matches. GROUP BY produces one result per revision. The first sum sees all orders. FILTER limits just the second sum. COALESCE returns zero when no row qualifies.",
  explain:
    "All orders total €1,250 in both revisions. Only B changes from true to false. Its €400 exactly reconciles the board’s move from €1,000 to €600. Neither an order deletion nor a price change is needed to explain it.",
  task: "Finance proposes including C in both versions. Edit the condition after WHERE so either an eligible order or any order from account C counts. Keep one row per revision and both sums. Will the gap close?",
  change: ["WHERE eligible", "WHERE eligible OR account = 'C'"],
  answer: [
    ["v1", 1250, 1250],
    ["v2", 1250, 850],
  ],
  why: "C adds €250 to both eligible sums. The gap stays at €400. The new totals are €1,250 and €850. B still explains their difference.",
  read: [
    [
      "DuckDB · See why FILTER can limit just one aggregate",
      "https://duckdb.org/docs/stable/sql/query_syntax/filter",
    ],
    [
      "OpenLineage · Compare direct amounts with indirect filters",
      "https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/",
    ],
    [
      "Snowflake · Find the filter-only example under limitations",
      "https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage",
    ],
  ],
  lab: "labs/01_filter.sql",
};
