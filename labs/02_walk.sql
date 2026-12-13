-- Each row says where a report gets its figure.
CREATE TEMP TABLE links AS FROM (VALUES
  ('North total', 'Weekly email'),
  ('Weekly email', 'Monday slides'),
  ('All stores', 'Company summary')
) AS t(source, report);

-- Try it
WITH RECURSIVE follow(source, report) AS (
  SELECT source, report FROM links
  WHERE source = 'North total'
  UNION
  SELECT links.source, links.report
  FROM links JOIN follow
    ON links.source = follow.report
)
SELECT source, report FROM follow
ORDER BY source, report;
