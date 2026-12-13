# Add a browser experiment

A lesson is a JavaScript file that exports a data object. The framework owns the database, editor, navigation, progress, result tables and checks. To add the next lesson, copy `lessons/08-evidence.js` to `lessons/17-your-topic.js`. Choose the next unused two-digit number. Do not renumber published lessons because their URLs and progress keys use this number.

## Choose the published lessons

The public classroom includes only the lesson IDs in `published.json`. The build validates every lesson and includes only the selected content in the browser bundle. Completion marks for unpublished lessons stay saved but do not count toward the displayed progress.

Keep future lesson outlines in `ROADMAP.md`. When a lesson is ready, add its ID in numerical order, move its section into `PLAN.md` and update the overview and README. Review the previous lesson’s closing paragraph. The renderer links the last tutorial to the field guide automatically. Rebuild the classroom and guide, then check both sets of links.

## Design each tutorial around one decision

[Lesson 1](lessons/01-filters.js), [Lesson 2](lessons/02-traversal.js) and [Lesson 3](lessons/03-vocabulary.js) use the [tutorial renderer](web/tutorial.js) and the shared DuckDB engine. Follow the [Diátaxis](https://diataxis.fr/) distinction between a guided experience and material readers consult afterwards.

- **Tutorial.** Give the reader a role, a specific mistake and one action. Show the real results side by side. Name the concept only after the learner sees what changed. Ask the learner to apply the idea in a new situation. Explain each choice and award progress for the correct answer.
- **Explanation.** Explain why the action worked. Connect the new term to a specific store, report or rule in the example.
- **How-to.** Give a procedure someone can apply to their own report.
- **Reference.** Provide the tables, the exact correction, editable SQL and further reading. Keep this optional.

Before publishing, ask a new reader to explain why North changed, what stayed the same and where they would look if another store disappeared. If they need a hint, revise the point where they got stuck. The automated tests verify behavior and numbers. Only a reader can demonstrate understanding.

## Edit a standard SQL lesson

| Field | What students see |
|---|---|
| module, title, question | Use an existing section name or start a new one. Give the lesson a short name and ask a decision someone could face at work. |
| concept, path, predict | Explain one idea in plain language. The diagram takes five strings in the order node, verb, node, verb, node. Ask for a prediction before the query runs. |
| setup, tables | Use DuckDB SQL to create temporary tables from synthetic values. List the table names using lowercase letters and underscores. Each preview displays up to eight rows. |
| query, expected | Supply editable SQL and its result as an array of rows in column order. Prefer explicitly formatted dates and simple scalar types. Keep results between 1 and 100 rows. |
| walkthrough, explain | Explain how to read the SQL and why the result follows. Name the limits of any simplified model. |
| task, change, answer, why | Give one concrete exercise. The two strings in change are a unique substring of query and its replacement. Supply the changed result and explain what it means. |
| read, lab | Include at least two pairs of link titles and HTTPS URLs. A companion filename such as labs/stores.sql is optional. |

The checker compares all result values, including duplicate rows, in column order and ignores row order and column labels. Values use their displayed string form, with null kept distinct. Different correct SQL can pass. A worked solution can earn a completion mark. This is a practice tool, so never put assessment secrets in the bundle.

## Edit a tutorial

Start with [the report trace](lessons/02-traversal.js). The tutorial field selects a visual in [tutorial.js](web/tutorial.js). The shared page handles the first action, undo, feedback, completion, further reading, SQL editing and recovery. Each visual supplies its own query and renders the returned rows. The tutorial starts with a real result. A correct answer unlocks the link to the next lesson.

Lessons 2 and 3 share SQL between the browser and the download. In the lab file, put the table setup before the line `-- Try it` and the editable query after it. The build reads both sections. Lesson 1 supplies its setup and correction separately so learners can see the list before and after the change. To introduce a new visual, add a renderer, validate its required fields in [build.mjs](web/build.mjs) and test its action, answers and edited SQL in [the browser suite](tests/browser.py).

## Build and preview

From the checkout use Node.js 22 or later, npm and Python 3. A browser can run the committed build with just the HTTP server. Opening index.html directly from the file system will block the worker in many browsers.

```sh
npm ci
npm run build
npm start
```

Open [the local classroom](http://127.0.0.1:8046/) and choose your lesson. Edit the lesson file and run the build again to pick up changes. No route registration or changes to the site shell are required. For local preview of a new lesson, add its ID to a local copy of the list and rebuild. Restore the published list and rebuild before committing a draft.

## Verify and publish

With Chrome and [uv](https://docs.astral.sh/uv/) installed, run `npm test`. The test serves a temporary local site, opens every published lesson on desktop and phone layouts, runs both result checks and verifies recovery and downloads. To test a deployed build, set COURSE_URL to the complete base URL including the trailing slash. Run `uv run --locked --group guide python tests/drafts.py` to test every lesson in a temporary build. Run `uv run --locked run.py all` for the separate local lab suite.

Commit lesson sources, index.html, publishing/filter.html and assets together. GitHub Pages serves the committed main branch from the repository root. The build regenerates the runtime, worker, compressed Wasm file, CSS reference, static HTML and third-party notices. Avoid hand edits to generated files. For changes to PLAN.md, reading.md or publishing/KIT.md, run `uv run --locked --group guide python build_guide.py` and commit guide.html.

## How it works

- [Build](web/build.mjs) discovers files in numerical order, validates content and bundles the classroom and calculator with their shared runtime. It reads pinned local npm packages. The [DuckDB-Wasm setup documentation](https://duckdb.org/docs/stable/clients/wasm/instantiation) explains worker instantiation. This pinned build uses the single-threaded EH binary.
- [Engine](web/engine.js) loads the compressed module from the same origin. Each execution creates a fresh connection, loads temporary tables inside a transaction, runs the SQL, rolls back and closes. It disables external database access and sets a 256 MB DuckDB memory limit. A stop, timeout or query error discards the worker. The next run starts another one.
- [Classroom](web/main.js) manages the editor and results. The UI shows and exports up to 100 rows. DuckDB still materializes the query result, so aggregate large examples inside SQL. The 15-second query limit and database memory setting are classroom guardrails. They do not bound total browser memory or provide an isolation boundary for untrusted code.
- [Calculator](web/filter.js) uses the same engine and the orders setup. The eight checkbox combinations run SQL against the orders table.
