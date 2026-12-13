-- This week's sales after correcting Station's region.
CREATE TEMP TABLE sales AS FROM (VALUES
  ('Harbor', 'North', 600),
  ('Station', 'South', 400),
  ('Market', 'South', 250)
) AS t(store, region, euros);

CREATE TEMP TABLE glossary AS FROM (VALUES
  ('Weekly email', 'Sales', 'North sales', 'North'),
  ('Company summary', 'Sales', 'Company sales', 'All')
) AS t(report, label, meaning, scope);

-- Try it
SELECT report, label, meaning,
       sum(euros) AS sales_eur,
       string_agg(store, ', ' ORDER BY euros DESC) AS stores
FROM glossary JOIN sales
  ON scope = 'All' OR region = scope
WHERE 'Sales' IN (label, meaning)
GROUP BY report, label, meaning
ORDER BY sales_eur;
