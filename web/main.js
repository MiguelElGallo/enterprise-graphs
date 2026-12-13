import { storeReport } from "./store-report.js";
import {
  escapeText as esc,
  investigation,
  checkpoint,
  attachCheck,
  attachVisual,
} from "./explore.js";
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
} from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { sql } from "@codemirror/lang-sql";
import { history, defaultKeymap, historyKeymap } from "@codemirror/commands";
import { syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { Engine } from "./engine.js";

const lessons = __LESSONS__;
const repo = "https://github.com/MiguelElGallo/enterprise-graphs";
const $ = (s) => document.querySelector(s);
const engine = new Engine();
const completed = new Set();
const drafts = new Map();
let current,
  view,
  serial = 0,
  busy = false,
  version,
  result,
  input,
  goal;
const href = (l) => "#w" + l.id;
const solution = (l) => l.query.replace(l.change[0], () => l.change[1]);
const saveKey = "enterprise-graphs:exercises:v1";
try {
  for (const id of JSON.parse(localStorage.getItem(saveKey) || "[]"))
    if (lessons.some((l) => l.id === id)) completed.add(id);
} catch {}
const extensions = [
  EditorView.lineWrapping,
  lineNumbers(),
  history(),
  highlightActiveLine(),
  sql(),
  syntaxHighlighting(
    HighlightStyle.define([
      { tag: tags.keyword, color: "#98d8ff", fontWeight: "600" },
      { tag: tags.string, color: "#ffc98d" },
      { tag: tags.number, color: "#efb0fa" },
      { tag: tags.comment, color: "#9bb8bb", fontStyle: "italic" },
    ]),
  ),
  EditorView.contentAttributes.of({
    "aria-label": "Editable DuckDB SQL",
    spellcheck: "false",
  }),
  keymap.of([
    {
      key: "Mod-Enter",
      run: () => {
        run();
        return true;
      },
    },
    ...defaultKeymap,
    ...historyKeymap,
  ]),
  EditorView.updateListener.of((update) => {
    if (update.docChanged) {
      $("#dirty").hidden =
        !result || result.sql === update.state.doc.toString();
    }
  }),
];
function outline() {
  let group = "";
  $("#outline").innerHTML =
    `<div class="summary"><b>Your progress</b><span>${completed.size} / ${lessons.length}</span></div>
    <progress max="${lessons.length}" value="${completed.size}" aria-label="Exercises passed"></progress>
    <nav aria-label="Course lessons">${lessons
      .map((l) => {
        const heading = group === l.module ? "" : `<h2>${esc(l.module)}</h2>`;
        group = l.module;
        return (
          heading +
          `<a href="${href(l)}" ${l === current ? 'aria-current="page"' : ""}><span class="${completed.has(l.id) ? "passed" : ""}">${completed.has(l.id) ? "✓" : l.id}</span>${esc(l.title)}</a>`
        );
      })
      .join("")}</nav>
    <div class="links"><a href="guide.html#research">Research brief ↗</a><a href="guide.html">Field guide ↗</a>
    <a href="${repo}/archive/refs/heads/main.zip">Download course ↓</a></div>`;
}
function menu(show) {
  $("#menu").setAttribute("aria-expanded", String(show));
  $("#outline").classList.toggle("open", show);
}
$("#menu").onclick = () => menu(!$("#outline").classList.contains("open"));
$("#outline").onclick = (e) => {
  if (e.target.closest("a")) menu(false);
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
function draw() {
  const l = current,
    index = lessons.indexOf(l),
    prev = lessons[index - 1],
    next = lessons[index + 1];
  $("#lesson").innerHTML = `
    <div class="meta"><span>LESSON ${l.id}</span><i>/</i>${esc(l.module)}</div>
    <h1>${esc(l.question)}</h1>
    ${
      l.explore
        ? investigation(l)
        : `<div class="intro"><p>${esc(l.concept)}</p>
      <figure aria-label="Relationship diagram">${l.path
        .map((v, i) =>
          i % 2
            ? `<span class="arrow">${esc(v)}<i></i></span>`
            : `<b>${esc(v)}</b>`,
        )
        .join("")}</figure>
    </div>`
    }
    <section class="work"><div class="prompt"><strong>Predict</strong><span>${esc(l.predict)}</span></div>
    <div class="bench">
     <section class="query"><div class="bar"><span class="sqltitle">SQL editor</span><button id="reset">Reset</button><button id="run" disabled>▶ &nbsp;Run SQL</button></div>
       <div id="editor"></div>
       <div class="foot"><button id="setup">View setup SQL</button><span>Ctrl / ⌘ + Enter</span></div>
     </section>
     <section class="results" aria-label="Data and results">
       <div class="bar"><button id="inputs" aria-pressed="true">Input data</button><button id="output" aria-pressed="false" disabled>Results</button>
       <button id="csv" hidden>CSV ↓</button></div>
       <div id="pane" aria-live="polite">Preparing tables…</div>
       <div class="foot"><span id="stats"></span><span id="dirty" hidden>Edited · run again</span></div>
     </section>
    </div><pre id="schema" hidden>${esc(l.setup)}</pre>
    <div id="report" role="status">Run the query, then compare the results with your prediction.</div></section>
    <details class="help"><summary>How to read this query</summary><p>${esc(l.walkthrough)}</p></details>
    <section class="exercise"><div class="meta">TRY IT YOURSELF</div><h2>${esc(l.title)}</h2>
      <p>${esc(l.task)}</p>
      <div class="actions"><button id="practice">Edit the query ↑</button><button id="solve">Load solution</button></div>
      <p class="note">Run your edit to check it. Matching the exercise result marks this lesson complete on this device.</p>
    </section>
    ${l.explore ? checkpoint(l.explore) : ""}
    <section class="reading"><h2>Further reading</h2>
      ${l.read.map(([label, url]) => `<a target="_blank" rel="noopener" href="${esc(url)}">${esc(label)} ↗</a>`).join("")}
      ${l.lab ? `<a target="_blank" rel="noopener" href="${repo}/blob/main/${l.lab}">Companion lab · ${l.lab.split("/")[1]} ↗</a>` : ""}
    </section>
    <div class="pager">${prev ? `<a href="${href(prev)}">← Previous lesson</a>` : "<span></span>"}
    ${next ? `<a href="${href(next)}">Next · ${esc(next.title)} →</a>` : '<a href="guide.html#research">Explore the research →</a>'}</div>
    <footer>Synthetic data · SQL runs in this tab · <a href="assets/NOTICES.txt">Software credits</a></footer>`;
  if (l.explore) attachCheck(l.explore);
  view = new EditorView({
    parent: $("#editor"),
    state: EditorState.create({ doc: drafts.get(l.id) ?? l.query, extensions }),
  });
  $("#run").onclick = () => (busy ? engine.stop() : run());
  $("#setup").onclick = () => {
    $("#schema").hidden = !$("#schema").hidden;
    $("#setup").textContent = $("#schema").hidden
      ? "View setup SQL"
      : "Hide setup SQL";
  };
  $("#reset").onclick = () => {
    setSQL(l.query);
    goal = false;
    result = null;
    $("#output").disabled = true;
    $("#dirty").hidden = true;
    $("#report").className = "";
    $("#report").textContent =
      "Starter query restored. Run it to see the result.";
    showInputs();
  };
  $("#practice").onclick = () => {
    goal = true;
    focusEditor();
  };
  $("#solve").onclick = () => {
    goal = true;
    setSQL(solution(l));
    focusEditor();
  };
  $("#inputs").onclick = showInputs;
  $("#output").onclick = showResult;
  $("#csv").onclick = download;
}
function focusEditor() {
  $("#report").textContent = current.task;
  $("#report").className = "";
  $(".work").scrollIntoView({ block: "start" });
  view.focus();
}
function setSQL(text) {
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: text },
    selection: { anchor: 0 },
  });
  view.scrollDOM.scrollTop = 0;
}
function table({ cols, data }) {
  return `<div class="tablewrap"><table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
  <tbody>${data.map((row) => `<tr>${row.map((v) => `<td>${v === null ? "<em>NULL</em>" : esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function tab(output) {
  $("#inputs").setAttribute("aria-pressed", String(!output));
  $("#output").setAttribute("aria-pressed", String(output));
  $("#csv").hidden = !output || !result?.count;
  $("#dirty").hidden = !output || result?.sql === view.state.doc.toString();
}
function showInputs() {
  tab(false);
  if (!input.length) return;
  $("#pane").innerHTML = input
    .map(([name, t]) => `<h3>${esc(name)}</h3>${table(t)}`)
    .join("");
  $("#stats").textContent = "First 8 rows per input table";
}
function showResult() {
  tab(true);
  $("#pane").innerHTML =
    table(result) + (result.count === 0 ? "<p>No matching rows.</p>" : "");
  $("#stats").textContent =
    (result.count > 100 ? "First 100 of " : "") +
    result.count +
    " rows · " +
    result.ms +
    " ms";
}
function download() {
  const rows = [result.cols, ...result.data];
  const csv = rows
    .map((row) =>
      row.map((v) => '"' + (v ?? "").replaceAll('"', '""') + '"').join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "lesson-" + current.id + "-visible-rows.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function matches(actual, expected) {
  const normalize = (rows) =>
    rows
      .map((r) => JSON.stringify(r.map((v) => (v == null ? null : String(v)))))
      .sort();
  return (
    actual.count === expected.length &&
    JSON.stringify(normalize(actual.data)) ===
      JSON.stringify(normalize(expected))
  );
}
function markComplete(l) {
  completed.add(l.id);
  try {
    localStorage.setItem(saveKey, JSON.stringify([...completed]));
  } catch {}
  outline();
}
function report() {
  const box = $("#report"),
    l = current;
  if (matches(result, l.answer)) {
    box.className = "ok";
    box.innerHTML = "<b>Exercise passed.</b> " + esc(l.why);
    markComplete(l);
  } else if (matches(result, l.expected)) {
    box.className = "ok";
    box.innerHTML =
      "<b>Starter result.</b> " +
      esc(l.explain) +
      (goal ? " Try the exercise edit below." : "");
  } else {
    const desired = goal ? l.answer : l.expected;
    const hint =
      result.count !== desired.length
        ? "Look for " +
          desired.length +
          " rows. Your query returned " +
          result.count +
          "."
        : "Check the column order and the values in each row.";
    box.className = "";
    box.textContent =
      "Your result differs from both examples. " +
      hint +
      " You can reset to the starter query.";
  }
}
function controls(running) {
  busy = running;
  $("#run").disabled = false;
  $("#run").textContent = running ? "■  Stop" : "▶  Run SQL";
  for (const id of ["#reset", "#practice", "#solve"]) $(id).disabled = running;
}
async function start() {
  if (!engine.worker) {
    $("#state").textContent = "Loading DuckDB…";
    $("#state").className = "state";
    version = await engine.guard(() => engine.start(), 60000);
  }
  $("#state").textContent = "DuckDB " + version;
  $("#state").className = "state ready";
}
function failure(err) {
  $("#report").className = "error";
  $("#report").textContent = err.message || String(err);
  $("#state").textContent = "Run to restart";
  $("#state").className = "state";
  if (!input.length && current.explore)
    $("#explorer").textContent = "Run SQL to retry the demonstration.";
  if (!input.length)
    $("#pane").textContent =
      "Could not load tables. Check your connection and retry.";
}
async function prepare() {
  await start();
  input = await engine.guard(async () => {
    const result = [];
    for (const name of current.tables) {
      result.push([
        name,
        await engine.execute(current, "SELECT * FROM " + name + " LIMIT 8"),
      ]);
    }
    if (current.explore) {
      const visual = await engine.execute(current, current.explore.sql);
      attachVisual(current.explore.kind, visual);
    }
    return result;
  }, 15000);
  showInputs();
}
async function run() {
  if (busy || $("#run").disabled) return;
  const token = serial,
    sqlText = view.state.doc.toString();
  if (!sqlText.trim()) {
    $("#report").textContent = "Enter a query or choose Reset.";
    return;
  }
  controls(true);
  $("#report").className = "";
  $("#report").textContent = "Running SQL…";
  result = null;
  $("#output").disabled = true;
  showInputs();
  try {
    if (!input.length) await prepare();
    else await start();
    const t = performance.now();
    const rows = await engine.guard(
      () => engine.execute(current, sqlText),
      15000,
    );
    if (token !== serial) return;
    result = { ...rows, ms: Math.round(performance.now() - t), sql: sqlText };
    $("#output").disabled = false;
    showResult();
    report();
    if (matchMedia("(max-width:760px)").matches)
      $(".results").scrollIntoView({ block: "start" });
  } catch (err) {
    if (token === serial) failure(err);
  } finally {
    if (token === serial) controls(false);
  }
}
let navigation = Promise.resolve();
function route() {
  const id = location.hash.slice(2);
  if (["#research", "#kit"].includes(location.hash)) {
    location.replace("guide.html" + location.hash);
    return;
  }
  const l = lessons.find((x) => x.id === id) || lessons[0];
  if (current === l && location.hash === href(l)) {
    window.scrollTo(0, 0);
    return;
  }
  const token = ++serial;
  if (busy) engine.stop();
  navigation = navigation.then(async () => {
    if (token !== serial) return;
    if (view) {
      drafts.set(current.id, view.state.doc.toString());
      view.destroy();
      view = null;
    }
    current = l;
    busy = false;
    goal = false;
    input = [];
    result = null;
    document.title = l.title + " · Enterprise Graphs";
    outline();
    menu(false);
    window.scrollTo(0, 0);
    if (l.tutorial === "store-report") {
      const root = document.createElement("div");
      $("#lesson").replaceChildren(root);
      await storeReport({
        root,
        lesson: l,
        next: lessons[lessons.indexOf(l) + 1],
        repo,
        table,
        complete: () => markComplete(l),
        execute: async (scenario, query) => {
          if (token !== serial) throw Error("Lesson changed.");
          busy = true;
          try {
            await start();
            if (token !== serial) throw Error("Lesson changed.");
            return await engine.guard(
              () => engine.execute(scenario, query),
              15000,
            );
          } catch (error) {
            if (token === serial) {
              $("#state").textContent = "Run to restart";
              $("#state").className = "state";
            }
            throw error;
          } finally {
            if (token === serial) busy = false;
          }
        },
      });
      return;
    }
    draw();
    try {
      await prepare();
    } catch (err) {
      failure(err);
    }
    if (token === serial) controls(false);
  });
}
window.addEventListener("hashchange", route);
route();
