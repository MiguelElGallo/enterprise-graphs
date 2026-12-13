-- Which stores count? Run the whole file in a fresh DuckDB session.
CREATE TEMP TABLE sales AS FROM (VALUES
  ('Harbor',600), ('Station',400), ('Market',250)
) t(store,euros);
CREATE TEMP TABLE regions AS FROM (VALUES
  ('Harbor','North'), ('Station','North'), ('Market','South')
) t(store,region);

-- The company total uses every sale. North counts only stores on its list.
CREATE TEMP VIEW report AS
SELECT (SELECT sum(euros) FROM sales) AS all_stores,
       sum(euros) AS north_sales
FROM sales JOIN regions USING (store)
WHERE region = 'North';

CREATE TEMP TABLE original AS SELECT * FROM report;
UPDATE regions SET region = 'South' WHERE store = 'Station';

SELECT 'Before' AS stage, * FROM original
UNION ALL
SELECT 'After', * FROM report
ORDER BY stage DESC;
