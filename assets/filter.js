import{b as c}from"./runtime.js?v=2ba07755bf98";var d=`CREATE TEMP TABLE orders AS FROM (VALUES
  ('A',600), ('B',400), ('C',250)) t(account,eur);
CREATE TEMP TABLE eligibility AS FROM (VALUES
  ('v1','A'), ('v1','B'), ('v2','A')) t(revision,account);
CREATE TEMP VIEW decisions AS
SELECT revision, account, eur, EXISTS (
  SELECT 1 FROM eligibility e
  WHERE e.revision = r.revision AND e.account = o.account
) AS eligible
FROM orders o
CROSS JOIN (VALUES ('v1'), ('v2')) r(revision);`,h=`SELECT revision,
       sum(eur) AS all_eur,
       coalesce(sum(eur) FILTER (
         WHERE eligible
       ), 0) AS eligible_eur
FROM decisions
GROUP BY revision
ORDER BY revision`;var s={module:"Graph foundations",title:"Filter dependencies",question:"Why did the board\u2019s total fall by \u20AC400?",concept:"Finance sees a drop in eligible order value. Operations says every order is still there. Both teams use the same three orders. Your job is to find which input changed and show why it matters.",explore:{kind:"orders",title:"Follow the money",instruction:"A filter decides which rows count. Switch from rule v1 to v2 and find the order that drops out. Then test a duplicate and an empty list.",sql:`WITH versions(revision) AS (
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
ORDER BY revision, account;`,notes:[["Where the number comes from","Each row in orders represents one order. Its eur field supplies a value. The eligibility list supplies a yes or no decision for that account. A filter dependency exists when changing that decision can change the result."],["What the graph must record","Lineage is a record of how data contributes to a result. Draw two arrows into eligible order value. Label the one from orders \u201Csupplies amount\u201D and the one from eligibility \u201Cfilters accounts\u201D. A map of amounts alone misses the cause of the drop."]],check:{question:"Starting with the original v1 and v2, what if C\u2019s order doubles to \u20AC500?",options:[["Both eligible totals rise by \u20AC250.","C\u2019s price increased, but it never qualified under either rule. Check its contribution in both revisions."],["Neither eligible total changes.","Gross order value rises to \u20AC1,500. C contributes zero to eligible order value in both versions."],["Only v2 rises by \u20AC250.","Only A qualifies under v2. A change to C\u2019s price cannot affect that total."]],correct:1},bridge:"You can now explain the \u20AC400 difference. Next, follow the filter through the reporting graph to find everyone who needs a warning."},predict:"Now compare the original two versions in SQL. Which column should stay constant?",setup:d,tables:["decisions"],query:h+";",expected:[["v1",1250,1e3],["v2",1250,600]],walkthrough:"Open View setup SQL to see how decisions is built. CROSS JOIN pairs each order with each revision. EXISTS asks whether at least one membership row matches. GROUP BY produces one result per revision. The first sum sees all orders. FILTER limits just the second sum. COALESCE returns zero when no row qualifies.",explain:"All orders total \u20AC1,250 in both revisions. Only B changes from true to false. Its \u20AC400 exactly reconciles the board\u2019s move from \u20AC1,000 to \u20AC600. Neither an order deletion nor a price change is needed to explain it.",task:"Finance proposes including C in both versions. Edit the condition after WHERE so either an eligible order or any order from account C counts. Keep one row per revision and both sums. Will the gap close?",change:["WHERE eligible","WHERE eligible OR account = 'C'"],answer:[["v1",1250,1250],["v2",1250,850]],why:"C adds \u20AC250 to both eligible sums. The gap stays at \u20AC400. The new totals are \u20AC1,250 and \u20AC850. B still explains their difference.",read:[["DuckDB \xB7 See why FILTER can limit just one aggregate","https://duckdb.org/docs/stable/sql/query_syntax/filter"],["OpenLineage \xB7 Compare direct amounts with indirect filters","https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/"],["Snowflake \xB7 Find the filter-only example under limitations","https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage"]],lab:"labs/01_filter.sql"};var n=new c,a=[...document.querySelectorAll("input")],e=i=>document.getElementById(i),E=Promise.resolve();function l(){let r=`SELECT coalesce(sum(eur),0), count(*)
FROM orders
WHERE account IN (${a.flatMap((t,o)=>t.checked?["'"+"ABC"[o]+"'"]:[]).join(", ")||"NULL"});`;E=E.then(async()=>{n.worker||await n.guard(()=>n.start(),6e4);let{data:t}=await n.guard(()=>n.execute(s,r),15e3),[o,p]=t[0].map(Number);e("amount").textContent="\u20AC"+o.toLocaleString("en-US"),e("change").textContent=(o<1e3?"\u2212":o>1e3?"+":"")+"\u20AC"+Math.abs(o-1e3).toLocaleString("en-US")+" vs v1",e("part").textContent=p+" of 3 orders included",e("bar").style.width=o/1250*100+"%",e("live-query").textContent=s.setup+`

`+r}).catch(t=>{e("amount").textContent="Unavailable",e("change").textContent=t.message,e("part").textContent="Try a preset to reload."})}function m(i){a.forEach((r,t)=>r.checked=t<i),l()}e("first").onclick=()=>m(2);e("second").onclick=()=>m(1);a.forEach(i=>i.onchange=l);l();
