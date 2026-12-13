// Each visual is a view of one DuckDB result. Changing a control selects rows
// from that result and leaves the student's editable SQL and output intact.
export const escapeText = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const esc = escapeText;
const money = (n) => "€" + Number(n).toLocaleString("en-US");

export function investigation(l) {
  const x = l.explore;
  return `<p class="case-intro">${esc(l.concept)}</p>
    <section class="investigation">
      <div class="meta">Explore · DuckDB</div>
      <h2>${esc(x.title)}</h2><p>${esc(x.instruction)}</p>
      <div id="explorer">Calculating the examples…</div>
      <details class="trace"><summary>SQL behind this visual</summary><p>DuckDB computes all the cases below. The controls select which results to display. The SQL exercise uses its own starting query.</p><pre>${esc(x.sql)}</pre></details>
    </section>
    <div class="takeaways">${x.notes.map(([heading, body]) => `<details class="help"><summary>${esc(heading)}</summary><p>${esc(body)}</p></details>`).join("")}</div>
    <div class="meta practice-title">Run the experiment</div>`;
}

export function checkpoint(x) {
  return `<section class="checkpoint"><div class="meta">Check your understanding</div>
   <h2>${esc(x.check.question)}</h2>
   <div class="choices">${x.check.options.map(([label], i) => `<button data-choice="${i}" aria-pressed="false">${esc(label)}</button>`).join("")}</div>
   <p role="status" id="feedback"></p>
   <p class="bridge">${esc(x.bridge)}</p></section>`;
}
export function attachCheck(x) {
  const choices = document.querySelectorAll("[data-choice]");
  const feedback = document.querySelector("#feedback");
  for (const [index, button] of choices.entries())
    button.onclick = () => {
      for (const choice of choices)
        choice.setAttribute("aria-pressed", String(choice === button));
      const ok = index === x.check.correct;
      feedback.className = ok ? "right" : "retry";
      feedback.textContent =
        (ok ? "Correct. " : "Try again. ") + x.check.options[index][1];
    };
}

function selector(label, key, options, selected) {
  return `<div class="selector" role="group" aria-label="${esc(label)}">${options.map(([id, text]) => `<button data-key="${key}" data-option="${esc(id)}" aria-pressed="${selected === id}">${esc(text)}</button>`).join("")}</div>`;
}

const orders = {
  defaults: { revision: "v1" },
  controls: (state) =>
    selector(
      "Eligibility scenario",
      "revision",
      [
        ["v1", "v1 · A + B"],
        ["v2", "v2 · A only"],
        ["duplicate", "Duplicate B"],
        ["empty", "Empty list"],
      ],
      state.revision,
    ),
  render(rows, { revision }) {
    const detail = rows.filter((r) => r.revision === revision);
    const { gross, eligible, joined } = detail[0];
    const meaning = {
      v1: "A and B qualify. C is still an order, so its €250 is part of the gross total.",
      v2: "B is still in orders. Its €400 contribution disappears when its membership ends. C stays excluded.",
      duplicate: `B appears twice in the list. An ordinary join would count it twice and produce ${money(joined)}. EXISTS counts the order once.`,
      empty:
        "No order qualifies. An empty sum returns NULL in SQL. The reporting rule uses COALESCE to display zero.",
    };
    return `<div class="money-view"><div>
      ${detail.map((row) => `<div class="order-row"><b>${esc(row.account)}</b><div class="track"><div class="${+row.matches ? "include" : "exclude"}" style="width:${(100 * Number(row.eur)) / Math.max(...detail.map((r) => +r.eur))}%">${money(row.eur)}</div></div><span>${+row.matches > 1 ? "2 matches" : +row.matches ? "Counts" : "Excluded"}</span></div>`).join("")}
      </div><div class="metric-card"><span>Eligible order value</span><strong>${money(eligible)}</strong><span>All orders &nbsp; ${money(gross)}</span></div></div><p class="finding">${meaning[revision]}</p>`;
  },
};

function map(paths) {
  const active = new Set(["rule"]),
    links = new Set();
  for (const path of paths) {
    const names = path.path.split(" → ");
    names.forEach((name, i) => {
      active.add(name);
      if (i) links.add(names[i - 1] + " " + name);
    });
  }
  const link = (key, d) =>
    `<path class="${links.has(key) ? "reached" : "pending"}" d="${d}" marker-end="url(#${links.has(key) ? "yes" : "no"})"/>`;
  const node = (name, x, y) =>
    `<g transform="translate(${x} ${y})" class="${active.has(name) ? "visited" : "future"}"><rect x="-45" y="-18" width="90" height="36" rx="8"/><text y="5">${name[0].toUpperCase() + name.slice(1)}</text></g>`;
  return `<svg viewBox="0 0 412 208" role="img" aria-label="Rule filters Metric. Metric feeds Board and Forecast. Board and Forecast also feed one another. Solid arrows show paths reached so far.">
    <defs>${[
      ["yes", "#00755d"],
      ["no", "#99adaa"],
    ]
      .map(
        ([id, color]) =>
          `<marker id="${id}" orient="auto" markerWidth="7" markerHeight="7" refX="6" refY="3"><path d="M0,0 L6,3 L0,6Z" fill="${color}"/></marker>`,
      )
      .join("")}</defs>
    ${link("rule metric", "M96 104 H178")}
    ${link("metric board", "M225 86 V32 H309")}
    ${link("metric forecast", "M225 122 V176 H309")}
    ${link("board forecast", "M344 50 V156")}
    ${link("forecast board", "M370 158 V52")}
    <g class="verbs"><text x="137" y="94">filters</text><text x="267" y="23">feeds</text><text x="267" y="166">feeds</text><text x="304" y="109">feeds</text></g>
    ${node("rule", 51, 104)}${node("metric", 225, 104)}${node("board", 357, 32)}${node("forecast", 357, 176)}</svg>`;
}
const routes = {
  defaults: { depth: "1" },
  controls: (state) =>
    selector(
      "Maximum number of hops",
      "depth",
      [
        ["1", "1 hop"],
        ["2", "2 hops"],
        ["3", "3 hops"],
        ["4", "4 hops"],
      ],
      state.depth,
    ),
  render(rows, { depth }) {
    const visible = rows.filter((r) => +r.hops <= +depth);
    const paths = visible.filter((r) => ["board", "forecast"].includes(r.node));
    const count = new Set(paths.map((r) => r.node)).size;
    const meaning = [
      "One arrow reaches the eligible metric. The metric is a calculation. No report has been reached yet.",
      "Both reports receive the metric directly. Each route starts at Rule and takes two hops.",
      "The two reports also feed each other. Two more paths appear, but the list of reports stays the same.",
      "A fourth hop would revisit Board or Forecast. The cycle guard stops both routes before that happens.",
    ];
    return `<div class="route-view">${map(visible)}<div>
      <strong>${count} reports · ${paths.length} report paths</strong>
      ${paths.length ? paths.map((r) => `<div class="path-row">${esc(r.path)}</div>`).join("") : "<p>Follow the outgoing feeds from Metric to find the first reports.</p>"}
      </div></div><p class="finding">${meaning[+depth - 1]} The graph follows filters and feeds only.</p>`;
  },
};

const terms = {
  defaults: { term: "Sales", revision: "v2" },
  controls(state, rows) {
    const labels = [...new Set(rows.map((r) => r.alias))].sort(
      (a, b) => a.length - b.length,
    );
    return (
      selector(
        "Lookup label",
        "term",
        labels.map((s) => [s, s]),
        state.term,
      ) +
      selector(
        "Rule version",
        "revision",
        [
          ["v1", "v1"],
          ["v2", "v2"],
        ],
        state.revision,
      )
    );
  },
  render(rows, { term, revision }) {
    const candidates = rows.filter(
      (r) => r.alias === term && r.revision === revision,
    );
    return `<div class="terms-view">${candidates.map((r) => `<div class="term"><span class="code-id">ID ${esc(r.id)}</span><b>${esc(r.label)}</b><span>${esc(r.scope)}</span><strong>${money(r.eur)}</strong></div>`).join("")}</div>
     <p class="finding">${candidates.length > 1 ? "Two matches. Ask whether the report includes all accounts or only eligible ones." : candidates[0].id === "E" ? "Board sales resolves to E. Change the revision to see the effect of removing B." : "Operations sales resolves to G. Eligibility has no effect on a sum of all orders."}</p>`;
  },
};

export function attachVisual(kind, { cols, data }) {
  const viz = { orders, routes, terms }[kind];
  const rows = data.map((row) =>
    Object.fromEntries(cols.map((c, i) => [c, row[i]])),
  );
  const state = { ...viz.defaults };
  const root = document.querySelector("#explorer");
  root.innerHTML = `<div class="switches">${viz.controls(state, rows)}</div><div id="observation" aria-live="polite"></div>`;
  function paint() {
    for (const control of root.querySelectorAll("button")) {
      control.setAttribute(
        "aria-pressed",
        String(state[control.dataset.key] === control.dataset.option),
      );
    }
    root.querySelector("#observation").innerHTML = viz.render(rows, state);
  }
  root.onclick = (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    state[button.dataset.key] = button.dataset.option;
    paint();
  };
  paint();
}
