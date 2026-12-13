// Both the eligibility experiment and the glossary resolve to the same order facts.
export const orders = `CREATE TEMP TABLE orders AS FROM (VALUES
  ('A',600), ('B',400), ('C',250)) t(account,eur);
CREATE TEMP TABLE eligibility AS FROM (VALUES
  ('v1','A'), ('v1','B'), ('v2','A')) t(revision,account);
CREATE TEMP VIEW decisions AS
SELECT revision, account, eur, EXISTS (
  SELECT 1 FROM eligibility e
  WHERE e.revision = r.revision AND e.account = o.account
) AS eligible
FROM orders o
CROSS JOIN (VALUES ('v1'), ('v2')) r(revision);`;

export const totals = `SELECT revision,
       sum(eur) AS all_eur,
       coalesce(sum(eur) FILTER (
         WHERE eligible
       ), 0) AS eligible_eur
FROM decisions
GROUP BY revision
ORDER BY revision`;
