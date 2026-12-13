import{b as a}from"./runtime.js?v=52b113041a69";var l=`CREATE TEMP TABLE orders AS FROM (VALUES
  ('A',600), ('B',400), ('C',250)) t(account,eur);
CREATE TEMP TABLE eligibility AS FROM (VALUES
  ('v1','A'), ('v1','B'), ('v2','A')) t(revision,account);
CREATE TEMP VIEW decisions AS
SELECT revision, account, eur, EXISTS (
  SELECT 1 FROM eligibility e
  WHERE e.revision = r.revision AND e.account = o.account
) AS eligible
FROM orders o
CROSS JOIN (VALUES ('v1'), ('v2')) r(revision);`;var u={setup:l},r=new a,c=[...document.querySelectorAll("input")],e=n=>document.getElementById(n),E=Promise.resolve();function s(){let i=`SELECT coalesce(sum(eur),0), count(*)
FROM orders
WHERE account IN (${c.flatMap((t,o)=>t.checked?["'"+"ABC"[o]+"'"]:[]).join(", ")||"NULL"});`;E=E.then(async()=>{r.worker||await r.guard(()=>r.start(),6e4);let{data:t}=await r.guard(()=>r.execute(u,i),15e3),[o,S]=t[0].map(Number);e("amount").textContent="\u20AC"+o.toLocaleString("en-US"),e("change").textContent=(o<1e3?"\u2212":o>1e3?"+":"")+"\u20AC"+Math.abs(o-1e3).toLocaleString("en-US")+" vs v1",e("part").textContent=S+" of 3 orders included",e("bar").style.width=o/1250*100+"%",e("live-query").textContent=u.setup+`

`+i}).catch(t=>{e("amount").textContent="Unavailable",e("change").textContent=t.message,e("part").textContent="Try a preset to reload."})}function d(n){c.forEach((i,t)=>i.checked=t<n),s()}e("first").onclick=()=>d(2);e("second").onclick=()=>d(1);c.forEach(n=>n.onchange=s);s();
