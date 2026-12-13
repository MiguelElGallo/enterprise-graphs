-- Each arrow points from a source to the report that uses its number.
CREATE TEMP TABLE links AS FROM (VALUES
  ('North total', 'Weekly email'),
  ('Weekly email', 'Monday slides'),
  ('All stores', 'Company summary')
) AS t(source, report);

-- The slides were copied before the email was corrected.
CREATE TEMP TABLE copies AS FROM (VALUES
  ('Weekly email', 600),
  ('Monday slides', 1000),
  ('Company summary', 1250)
) AS t(report, saved_eur);

-- Try it
WITH RECURSIVE follow(source, report) AS (
  SELECT source, report FROM links
  WHERE source = 'North total'
  UNION
  SELECT links.source, links.report
  FROM links JOIN follow
    ON links.source = follow.report
)
SELECT source, report, saved_eur
FROM follow JOIN copies USING (report)
ORDER BY source, report;
