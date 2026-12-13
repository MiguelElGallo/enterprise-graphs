import { escapeText as esc } from "./text.js";

const money = (value) => "€" + Number(value).toLocaleString("en-US");
const reading = ([title, url]) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(title)} ↗</a>`;
const paragraphs = (lines) =>
  lines.map((line) => `<p>${esc(line)}</p>`).join("");

const reports = {
  "store-report": {
    query: (l) => `WITH north AS (
      ${l.query.replace(/;$/, "")}
    )
    SELECT store, region, euros, sales_eur, (SELECT sum(euros) FROM sales) AS company
    FROM sales JOIN regions USING (store) CROSS JOIN north
    ORDER BY euros DESC;`,
    render(data, fixed, original) {
      const [, , , north, total] = data[0];
      const before = original[0][3];
      const html = `<table aria-label="Sales by store"><thead><tr><th>Store</th><th>Region</th><th>Sales</th></tr></thead>
        <tbody id="store-list">${data
          .map(
            ([store, region, amount]) =>
              `<tr ${store === "Station" ? 'id="station"' : ""}><th scope="row">${esc(store)}</th><td>${esc(region)}</td><td>${money(amount)}</td></tr>`,
          )
          .join("")}</tbody></table>
        <div class="totals">
          <div>North report<strong id="north">${fixed ? `<del>${money(before)}</del> ` : ""}${money(north)}</strong></div>
          <div>All stores<strong id="company">${money(total)}</strong></div>
        </div>`;
      return {
        html,
        outcome: fixed
          ? `Only Harbor counts now. North’s total fell by ${money(before - north)} because Station’s sales now count toward South. No sale changed. The company total is still ${money(total)}.`
          : `North counts Harbor (€600) and Station (€400). Together they sold ${money(north)}.`,
      };
    },
    graph: `<div class="store-graph">
        <div><b>Sales records</b>Supply the amounts <em aria-hidden="true">↓</em></div>
        <div><b>Store list</b>Decides which stores count <em aria-hidden="true">↓</em></div>
        <strong>North report</strong>
      </div>`,
  },
  routes: {
    query: (l, fixed) => (fixed ? l.query : l.preview),
    render(data, fixed, original) {
      // Draw the two chains in copy order, independently of SQL row order.
      const saved = new Map(
        fixed ? data.map(([, report, value]) => [report, Number(value)]) : [],
      );
      const north = 600;
      function chain(start, affected) {
        const seen = new Set([start]);
        let source = start,
          html = "";
        while (true) {
          const next = original.find(([from]) => from === source)?.[1];
          if (!next || seen.has(next)) break;
          seen.add(next);
          const amount = saved.get(next);
          const [state, status] = !affected
            ? ["unaffected", "No check for this change"]
            : !fixed
              ? ["pending", "Check this copy"]
              : amount === north
                ? ["current", "Up to date"]
                : ["stale", "Needs updating"];
          html += `<li class="${state}">
            <span class="copy-arrow" role="img" aria-label="supplies this number to">↓</span>
            <div><b>${esc(next)}</b>${amount !== undefined ? `<strong>${money(amount)}</strong>` : ""}<small>${status}</small></div>
          </li>`;
          source = next;
        }
        return html;
      }
      const html = `<div class="copy-map">
        <section>
          <div class="copy-source"><h3>North total</h3>
            <strong><del>€1,000</del> ${money(north)}</strong>
            <p>Only North stores count. Moving Station to South removes €400.</p></div>
          <ol aria-label="Copies of the North total">${chain("North total", true)}</ol>
        </section>
        <section>
          <div class="copy-source"><h3>All stores</h3>
            <strong>€1,250</strong>
            <p>Station’s €400 counts whether the store is in North or South.</p></div>
          <ol aria-label="Copies of the company total">${chain("All stores", false)}</ol>
        </section>
      </div>`;
      return {
        html,
        outcome: fixed
          ? `The email already shows ${money(saved.get("Weekly email"))}. The slides still show ${money(saved.get("Monday slides"))}. Update the slides to ${money(north)}.`
          : "Start with the total that changed. Follow its arrows and check each copy you reach.",
      };
    },
  },
  terms: {
    query: (l) => l.query,
    render(data, fixed) {
      const html = `<div class="definitions">${data
        .map(
          ([report, label, meaning, amount, stores]) =>
            `<section><h3>${esc(report)}</h3><span>${esc(label)}</span><strong>${money(amount)}</strong>
        ${fixed ? `<b>${esc(meaning)}</b><p>${esc(stores)}</p>` : ""}</section>`,
        )
        .join("")}</div>`;
      return {
        html,
        outcome: fixed
          ? "Both totals are correct. The email counts stores in North. The company summary counts all three stores."
          : "Both reports use the word “Sales”. What does each one count?",
      };
    },
  },
};

export function tutorial({
  root,
  lesson: l,
  execute,
  complete,
  table,
  repo,
  prev,
  next,
}) {
  const visual = reports[l.tutorial];
  const corrected = l.correction
    ? { ...l, setup: l.setup + "\n" + l.correction }
    : l;
  root.innerHTML = `<article class="stores">
    <div class="meta"><span>Lesson ${l.id}</span> <i>/</i> ${esc(l.module)}</div>
    <h1>${esc(l.title)}</h1>
    <p>${esc(l.intro)}</p>
    <p>${esc(l.problem)}</p>
    <section class="week" aria-labelledby="week-heading">
      <h2 class="meta" id="week-heading">${esc(l.heading)}</h2>
      <div id="example"></div>
      <p role="status" id="outcome">Opening the example…</p>
      <button id="move" disabled>${esc(l.action)}</button>
    </section>
    <div id="more" hidden>
      <div class="idea">
        <h2>${esc(l.idea)}</h2>
        ${paragraphs(l.why)}
      </div>
      <section class="try-store" aria-labelledby="check-title">
        <div class="meta">Try it yourself</div>
        <h2 id="check-title">${esc(l.check.question)}</h2>
        <p>${esc(l.check.situation)}</p>
        <div class="choices">${l.check.options.map(([label], i) => `<button data-choice="${i}" aria-pressed="false">${esc(label)}</button>`).join("")}</div>
        <p id="feedback" role="status"></p>
        <div class="handoff" hidden>
          <p>${esc(l.bridge)}</p>
          ${next ? `<a href="#w${next.id}">Next · ${esc(next.title)} →</a>` : '<a href="guide.html">Review the lessons in the field guide →</a>'}
        </div>
      </section>
      <h2 class="meta">Optional reading and practice</h2>
      <details id="graph">
        <summary>${esc(l.explainTitle)} <span>Explanation</span></summary>
        <p>${esc(l.explain[0])}</p>
        ${visual.graph || ""}
        ${paragraphs(l.explain.slice(1))}
        ${l.read.slice(1).map(reading).join("<br>")}
      </details>
      <details id="workplace">
        <summary>${esc(l.howTitle)} <span>How-to</span></summary>
        <ol>${l.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <p>${esc(l.caution)}</p>
      </details>
      <details id="reference">
        <summary>${esc(l.sqlTitle)} <span>Reference</span></summary>
        <p>${esc(l.sqlHelp)}</p>
        <details class="setup"><summary>See the setup SQL</summary><pre>${esc(corrected.setup)}</pre></details>
        <label for="store-sql">${esc(l.trySql)}</label>
        <textarea id="store-sql" rows="${l.query.split("\n").length + 1}" spellcheck="false">${esc(l.query)}</textarea>
        <div class="actions"><button id="run">Run SQL</button><button id="reset">Reset SQL</button></div>
        <div id="sql-result" role="status"></div>
        <p>Each run uses a fresh copy of the example data. Editing the SQL leaves the example above unchanged.</p>
        ${reading(l.read[0])}<br>
        <a href="${l.lab}" download>Download the SQL example ↓</a>
      </details>
    </div>
    <footer>${prev ? `<a href="#w${prev.id}">← Previous lesson</a> · ` : ""}Fictional stores · Runs in your browser</footer>
  </article>`;
  const find = (s) => root.querySelector(s);
  const move = find("#move"),
    output = find("#outcome"),
    more = find("#more");
  const feedback = find("#feedback"),
    choices = [...find(".choices").children];
  const editor = find("#store-sql"),
    answer = find("#sql-result");
  let original;
  function resetEditor() {
    editor.value = l.query;
    answer.replaceChildren();
  }
  function working(value) {
    move.disabled = value;
    find("#run").disabled = value;
    find("#reset").disabled = value;
  }
  function restoreFocus(button, refocus) {
    if (
      refocus &&
      document.activeElement === document.body &&
      root.isConnected
    ) {
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: "nearest" });
    }
  }
  async function display(fixed) {
    const refocus = document.activeElement === move;
    working(true);
    try {
      const { data } = await execute(
        fixed ? corrected : l,
        visual.query(l, fixed),
      );
      if (!fixed) original = data;
      const { html, outcome } = visual.render(data, fixed, original);
      find("#example").innerHTML = html;
      find(".week").classList.toggle("corrected", fixed);
      output.textContent = outcome;
      move.textContent = fixed ? l.undo : l.action;
      move.onclick = () => display(!fixed);
      more.hidden = !fixed;
      find(".handoff").hidden = true;
      feedback.textContent = "";
      choices.forEach((button) => button.setAttribute("aria-pressed", "false"));
      for (const detail of more.querySelectorAll("details"))
        detail.open = false;
      resetEditor();
      if (fixed && root.isConnected)
        find(".week").scrollIntoView({ block: "start" });
    } catch (error) {
      output.textContent =
        "The report could not load. Check your connection and try again.";
      move.textContent = "Retry";
      move.onclick = () => display(fixed);
      console.warn(error.message);
    } finally {
      working(false);
      restoreFocus(move, refocus);
    }
  }
  choices.forEach((button, index) => {
    button.onclick = () => {
      for (const choice of choices)
        choice.setAttribute("aria-pressed", String(choice === button));
      const ok = index === l.check.correct;
      feedback.className = ok ? "right" : "retry";
      feedback.textContent =
        l.check.options[index][1] +
        (ok ? " You’ve finished Lesson " + Number(l.id) + "." : "");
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
    const refocus = document.activeElement === find("#run");
    working(true);
    answer.textContent = "Running…";
    try {
      const result = await execute(corrected, sql);
      if (editor.value.trim() === sql)
        answer.innerHTML = result.count
          ? table(result) + (result.count > 100 ? "First 100 rows shown." : "")
          : "No rows returned.";
    } catch (error) {
      if (editor.value.trim() === sql) answer.textContent = error.message;
    } finally {
      working(false);
      restoreFocus(find("#run"), refocus);
    }
  };
  return display(false);
}
