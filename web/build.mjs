import { build } from "esbuild";
import {
  readFileSync as read,
  writeFileSync as write,
  readdirSync as ls,
  copyFileSync as copy,
  mkdirSync,
} from "node:fs";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

mkdirSync("assets", { recursive: true });
const hash = (data) =>
  createHash("sha256").update(data).digest("hex").slice(0, 12);
const files = ls("lessons")
  .filter((name) => /^\d\d-.*\.js$/.test(name))
  .sort();
const course = [];
for (const name of files) {
  const lesson = (await import("../lessons/" + name)).default;
  const id = name.slice(0, 2);
  assert(+id === course.length + 1, "Expected sequential lessons at " + name);
  for (const [label, url] of lesson.read)
    assert(label && new URL(url).protocol === "https:");
  if (lesson.lab)
    assert(lesson.lab.match(/^labs\/[\w.]+$/) && read(lesson.lab).length);
  if (lesson.tutorial) {
    assert(["store-report", "routes", "terms"].includes(lesson.tutorial), name);
    if (!lesson.setup) {
      // The runnable file is also the source of the browser example.
      const parts = read(lesson.lab, "utf8").split("-- Try it");
      assert(parts.length === 2, name + " needs setup and query");
      [lesson.setup, lesson.query] = parts.map((part) => part.trim());
    }
    for (const key of [
      "module",
      "title",
      "heading",
      "idea",
      "explainTitle",
      "howTitle",
      "caution",
      "sqlTitle",
      "sqlHelp",
      "trySql",
      "bridge",
      "undo",
      "intro",
      "problem",
      "action",
      "setup",
      ...(lesson.tutorial === "store-report" ? ["correction"] : []),
      ...(lesson.tutorial === "routes" ? ["preview"] : []),
      "query",
      "lab",
    ])
      assert(
        typeof lesson[key] === "string" && lesson[key].trim(),
        name + " needs " + key,
      );
    const { check, steps } = lesson;
    assert(
      [steps, lesson.why, lesson.explain].every(
        (lines) => lines.length && lines.every(Boolean),
      ) && lesson.read.length >= 2,
      name + " guide",
    );
    assert(
      check.situation &&
        check.question &&
        check.options.length >= 2 &&
        check.options[check.correct] &&
        check.options.every(([label, reason]) => label && reason),
      name + " understanding check",
    );
    course.push({ ...lesson, id, name });
    continue;
  }
  for (const key of [
    "module",
    "title",
    "question",
    "concept",
    "predict",
    "setup",
    "query",
    "walkthrough",
    "explain",
    "task",
    "why",
  ]) {
    assert(
      typeof lesson[key] === "string" && lesson[key].trim(),
      name + " needs " + key,
    );
  }
  assert(
    lesson.tables.length && lesson.tables.every((t) => /^[a-z_]+$/.test(t)),
    name + " table names",
  );
  assert(
    lesson.path?.length === 5 && lesson.read.length >= 2,
    name + " diagram and reading",
  );
  for (const rows of [lesson.expected, lesson.answer]) {
    assert(
      rows.length &&
        rows.length <= 100 &&
        rows.every((r) => Array.isArray(r) && r.length === rows[0].length),
      name + " check rows",
    );
  }
  const [before, after] = lesson.change;
  assert(
    before && lesson.query.split(before).length === 2 && before !== after,
    name + " exercise needs one unique edit",
  );
  assert.notDeepEqual(lesson.expected, lesson.answer);
  course.push({ ...lesson, id, name });
}
// Validate the full source collection, then ship only the published lessons.
const published = JSON.parse(read("published.json", "utf8"));
const visible = course.filter((lesson) => published.includes(lesson.id));
assert(visible.length, "Publish at least one lesson");
assert.deepEqual(
  visible.map((lesson) => lesson.id),
  published,
  "Published IDs must exist and appear once in course order",
);
const pkg = JSON.parse(read("package.json"));
const wasmDir = "node_modules/@duckdb/duckdb-wasm/dist/";
const binary = read(wasmDir + "duckdb-eh.wasm");
const worker = read(wasmDir + "duckdb-browser-eh.worker.js");
const version = hash(worker) + hash(binary);
write("assets/engine.gz", gzipSync(binary, { level: 9 }));
write("assets/worker.js", worker);
for (const face of ["manrope", "source-code-pro"]) {
  copy(
    "node_modules/@fontsource-variable/" +
      face +
      "/files/" +
      face +
      "-latin-wght-normal.woff2",
    "assets/" + face + ".woff2",
  );
}
const result = await build({
  entryPoints: { classroom: "web/main.js", filter: "web/filter.js" },
  splitting: true,
  chunkNames: "runtime",
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  metafile: true,
  outdir: "assets",
  legalComments: "inline",
  define: {
    __LESSONS__: JSON.stringify(visible),
    __ENGINE__: JSON.stringify(version),
  },
});
// Include the shared runtime revision in both import URLs for Pages caches.
for (const name of ["classroom", "filter"]) {
  const file = "assets/" + name + ".js";
  const code = read(file, "utf8");
  assert(code.includes('"./runtime.js"'));
  write(
    file,
    code.replace(
      '"./runtime.js"',
      '"./runtime.js?v=' + hash(read("assets/runtime.js")) + '"',
    ),
  );
}
const packages = new Set([
  "@fontsource-variable/manrope",
  "@fontsource-variable/source-code-pro",
]);
for (const file of Object.keys(result.metafile.inputs)) {
  const match = file.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/);
  if (match) packages.add(match[1]);
}
const notices = [
  "DuckDB and DuckDB-Wasm " + pkg.dependencies["@duckdb/duckdb-wasm"],
  read("web/DuckDB.LICENSE"),
  read("web/DuckDB-Wasm.LICENSE"),
];
for (const name of [...packages].sort()) {
  if (name === "@duckdb/duckdb-wasm") continue;
  const dir = "node_modules/" + name + "/";
  const licenses = ls(dir).filter((f) =>
    /^(license|licence|notice|copying)(\.|$)/i.test(f),
  );
  assert(licenses.length, "Missing license for " + name);
  notices.push(
    name + " " + JSON.parse(read(dir + "package.json")).version,
    ...licenses.map((f) => read(dir + f)),
  );
}
write("assets/NOTICES.txt", notices.join("\n\n"));
const template = read("web/shell.html", "utf8");
write(
  "publishing/filter.html",
  read("web/filter.html", "utf8").replace(
    "FILTER_HASH",
    hash(read("assets/filter.js")),
  ),
);
write(
  "index.html",
  template
    .replace("APP_HASH", hash(read("assets/classroom.js")))
    .replace("STYLE_HASH", hash(read("web/course.css"))),
);
console.log(
  "Published",
  visible.length,
  "of",
  course.length,
  "lessons in the browser build.",
);
