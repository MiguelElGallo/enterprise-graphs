import { escapeText as esc } from "./explore.js";

const money = (value) => "€" + Number(value).toLocaleString("en-US");
const report = (l) => `WITH north AS (
  ${l.query.replace(/;$/, "")}
)
SELECT store, region, euros, sales_eur, (SELECT sum(euros) FROM sales) AS company
FROM sales JOIN regions USING (store) CROSS JOIN north
ORDER BY euros DESC;`;

// First show the discrepancy and one action. Unpack the idea only after the learner sees the change.
export function storeReport({
  root,
  lesson: l,
  execute,
  complete,
  table,
  repo,
  next,
}) {
  root.innerHTML = `<article class="stores">
    <div class="meta"><span>Lesson ${l.id}</span> <i>/</i> ${esc(l.module)}</div>
    <h1>${esc(l.question)}</h1>
    <p>${esc(l.intro)}</p>
    <p>${esc(l.problem)}</p>
    <section class="week" aria-labelledby="week-heading">
      <h2 class="meta" id="week-heading">This week’s sales</h2>
      <table aria-label="Sales by store"><thead><tr><th>Store</th><th>Region</th><th>Sales</th></tr></thead>
      <tbody id="store-list"><tr><td colspan="3">Opening the report…</td></tr></tbody></table>
      <div class="totals">
        <div>North report<strong id="north">…</strong></div>
        <div>All stores<strong id="company">…</strong></div>
      </div>
      <p role="status" id="outcome"></p>
      <button id="move" class="primary" disabled>${esc(l.action)}</button>
    </section>
    <div id="more" hidden>
      <div class="idea">
        <h2>Why did the report change?</h2>
        <p>The sales records tell you <b>how much</b> each store sold. The store list tells you <b>which stores to count</b>.</p>
        <p>A <b>dependency</b> is something a report needs to produce its result. The store list is a dependency even though it contains no sales amounts.</p>
      </div>
      <section class="try-store" aria-labelledby="check-title">
        <div class="meta">Try it yourself</div>
        <h2 id="check-title">${esc(l.check.question)}</h2>
        <p>${esc(l.check.situation)}</p>
        <div class="choices">${l.check.options.map(([label], i) => `<button data-choice="${i}" aria-pressed="false">${esc(label)}</button>`).join("")}</div>
        <p id="feedback" role="status"></p>
      </section>
      <details id="graph">
        <summary>Why does this matter for graphs? <span>Explanation</span></summary>
        <p>A graph shows connections. Here each arrow points from something the report uses to the report itself.</p>
        <div class="store-graph">
          <div><b>Sales records</b>Supply the amounts <em aria-hidden="true">↓</em></div>
          <div><b>Store list</b>Decides which stores count <em aria-hidden="true">↓</em></div>
          <strong>North report</strong>
        </div>
        <p>Imagine drawing only the left arrow. You might spend all morning checking sales. The second arrow gives you another place to look.</p>
        <p>Tracing where a result comes from is called <b>data lineage</b>. <a href="${esc(l.read[1][1])}" target="_blank" rel="noopener">${esc(l.read[1][0])} ↗</a></p>
      </details>
      <details id="workplace">
        <summary>How can I investigate a change at work? <span>How-to</span></summary>
        <ol>${l.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <p>In this example, Station’s €400 explains the entire drop. In a real report, check the records too. Two other changes could cancel each other out.</p>
      </details>
      <details id="reference">
        <summary>What SQL produced the total? <span>Reference</span></summary>
        <p>Each store appears once in each table. This query pairs the sales records with the corrected store list by name. A production report would usually use a stable store ID.</p>
        <p><b>JOIN</b> pairs each store with its region. <b>WHERE</b> keeps the stores in North. <b>SUM</b> adds their sales.</p>
        <details class="setup"><summary>See the tables and the correction</summary><pre>${esc(l.setup)}\n${esc(l.correction)}</pre></details>
        <label for="store-sql">Run the query for North. Then replace North with South and run it again. Do you get €400 + €250?</label>
        <textarea id="store-sql" rows="5" spellcheck="false">${esc(l.query)}</textarea>
        <div class="actions"><button id="run" class="primary">Run SQL</button><button id="reset">Reset SQL</button></div>
        <div id="sql-result" role="status"></div>
        <p>Each run uses a fresh copy of the corrected list. Editing the SQL here leaves the report above unchanged.</p>
        <a href="${esc(l.read[0][1])}" target="_blank" rel="noopener">${esc(l.read[0][0])} ↗</a><br>
        <a href="${repo}/blob/main/${l.lab}" target="_blank" rel="noopener">Downloadable SQL example ↗</a>
      </details>
      <div class="handoff" hidden>
        <p>Next, you’ll find two reports that use the same list of accounts. In the <a href="publishing/filter.html">orders example</a>, accounts A, B and C have the same amounts as Harbor, Station and Market. The board counts an order only if the account is on the list.</p>
        <a href="#w${next.id}">Next · ${esc(next.title)} →</a>
      </div>
    </div>
    <footer>Fictional stores · Runs in your browser · <a href="assets/NOTICES.txt">Software credits</a></footer>
  </article>`;

  const find = (s) => root.querySelector(s);
  const move = find("#move"),
    output = find("#outcome"),
    more = find("#more");
  const feedback = find("#feedback"),
    choices = [...find(".choices").children];
  const editor = find("#store-sql"),
    answer = find("#sql-result");
  const corrected = { ...l, setup: l.setup + "\n" + l.correction };
  let before;
  function resetEditor() {
    editor.value = l.query;
    answer.replaceChildren();
  }
  function working(value) {
    move.disabled = value;
    find("#run").disabled = value;
    find("#reset").disabled = value;
  }
  async function display(fixed) {
    const refocus = document.activeElement === move;
    working(true);
    try {
      const { data } = await execute(fixed ? corrected : l, report(l));
      const [, , , north, total] = data[0];
      if (!fixed) before = north;
      find("#store-list").innerHTML = data
        .map(
          ([store, region, amount]) =>
            `<tr ${store === "Station" ? 'id="station"' : ""}><th scope="row">${esc(store)}</th><td>${esc(region)}</td><td>${money(amount)}</td></tr>`,
        )
        .join("");
      find(".week").classList.toggle("corrected", fixed);
      find("#north").innerHTML =
        (fixed ? `<del>${money(before)}</del> ` : "") + money(north);
      find("#company").textContent = money(total);
      output.textContent = fixed
        ? `Only Harbor counts now. North’s total fell by ${money(before - north)} because Station’s sales now count toward South. No sale changed. The company total is still ${money(total)}.`
        : `North counts Harbor (€600) and Station (€400). Together they sold ${money(north)}.`;
      move.textContent = fixed ? "Undo the move" : l.action;
      move.onclick = () => display(!fixed);
      more.hidden = !fixed;
      find(".handoff").hidden = true;
      feedback.textContent = "";
      choices.forEach((button) => button.setAttribute("aria-pressed", "false"));
      for (const detail of more.querySelectorAll("details"))
        detail.open = false;
      resetEditor();
      if (fixed) find(".week").scrollIntoView({ block: "start" });
    } catch (error) {
      output.textContent =
        "The report could not load. Check your connection and try again.";
      move.textContent = "Retry";
      move.onclick = () => display(fixed);
      console.warn(error.message);
    } finally {
      working(false);
      if (refocus) move.focus({ preventScroll: true });
    }
  }
  choices.forEach((button, index) => {
    button.onclick = () => {
      for (const choice of choices)
        choice.setAttribute("aria-pressed", String(choice === button));
      const ok = index === l.check.correct;
      feedback.className = ok ? "right" : "retry";
      feedback.textContent = l.check.options[index][1];
      if (ok) {
        find(".handoff").hidden = false;
        complete();
      }
    };
  });
  find("#reset").onclick = resetEditor;
  editor.oninput = () => answer.replaceChildren();
  find("#run").onclick = async () => {
    const sql = editor.value.trim();
    if (!sql) {
      answer.textContent = "Enter a query or choose Reset SQL.";
      return;
    }
    working(true);
    answer.textContent = "Running…";
    try {
      const result = await execute(corrected, sql);
      if (editor.value.trim() === sql)
        answer.innerHTML = result.count
          ? table(result) + (result.count > 100 ? "First 100 rows shown." : "")
          : "No rows returned.";
    } catch (error) {
      answer.textContent = error.message;
    } finally {
      working(false);
    }
  };
  return display(false);
}
