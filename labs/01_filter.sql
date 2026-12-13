-- DuckDB. One row per order. The eligible accounts are a set, so use EXISTS.
WITH orders(id, account, eur) AS (
    VALUES ('O1','A',600), ('O2','B',400), ('O3','C',250)
), eligibility(revision, account) AS (
    VALUES ('v1','A'), ('v1','B'), ('v2','A')
), scenarios(revision) AS (VALUES ('v1'), ('v2'))
SELECT s.revision, sum(o.eur) AS all_orders_eur,
       coalesce(sum(o.eur) FILTER (WHERE EXISTS (
           SELECT 1 FROM eligibility e
           WHERE e.revision = s.revision AND e.account = o.account
       )), 0) AS eligible_orders_eur
FROM orders o CROSS JOIN scenarios s
GROUP BY s.revision ORDER BY s.revision;
