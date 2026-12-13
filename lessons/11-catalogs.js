export default {
  module: "Platform evidence",
  title: "Catalog identity",
  question: "Should two catalogs share one orders node?",
  concept:
    "A namespace gives a name its context. Two platforms can use identical catalog, schema and table names for unrelated assets. A masked placeholder hides identity. A path-only observation needs a separate mapping. These synthetic rows represent simplified Snowflake and Unity Catalog exports after normalization.",
  path: ["Platform", "scopes", "Name", "identifies", "Asset"],
  predict:
    "After setting masked and path-only records aside, how many distinct names survive case folding?",
  tables: ["observations"],
  setup: `CREATE TEMP TABLE observations AS FROM (VALUES
 ('snow/a1','LAB.RAW.ORDERS','named'),
 ('uc/m1','lab.raw.orders','named'),
 ('snow/a1','***','masked'),
 ('uc/m1',NULL,'path only')) t(scope,asset,status);`,
  query: `SELECT count(DISTINCT lower(asset))
         FILTER (WHERE status = 'named') AS assets,
       count(*) FILTER (WHERE status <> 'named')
         AS unresolved
FROM observations;`,
  expected: [[1, 2]],
  walkthrough:
    "Each count sees the same four records but applies its own FILTER. The first counts unique identifiers among named assets. The second counts every unresolved record, including those with no asset name. Using count(asset) there would lose the row with a missing name.",
  explain:
    "Both named rows collapse to the same spelling. A match on normalized text alone has discarded the account and metastore boundaries. The other two records remain unresolved, so we cannot count them as confirmed assets.",
  task: "Include scope and a slash before lower(asset) inside count(DISTINCT …). Preserve the unresolved count.",
  change: ["lower(asset)", "scope || '/' || lower(asset)"],
  answer: [[2, 2]],
  why: "Two scoped identifiers now survive. Real adapters must preserve native IDs, quoting rules and object versions. An approved mapping can link equivalent assets later.",
  read: [
    [
      "Snowflake · GET_LINEAGE output and masking",
      "https://docs.snowflake.com/en/sql-reference/functions/get_lineage-snowflake-core",
    ],
    [
      "Databricks · Lineage system tables",
      "https://docs.databricks.com/aws/en/admin/system-tables/lineage",
    ],
  ],
  lab: "labs/11_sources.py",
};
