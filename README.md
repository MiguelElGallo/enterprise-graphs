# Enterprise Graphs

**[Start lesson 1 in your browser →](https://miguelelgallo.github.io/enterprise-graphs/#w01)**

## Which stores count?

You manage the North region. Your weekly report includes a store that belongs to South. Can you fix the report without changing a single sale?

1. Look at the sales for Harbor, Station and Market. Compare the North total with the total for all stores.
2. Select **Move Station to South**. Which total changed? You can undo the move and try again.
3. Decide what to check if Harbor is missing next week. Your answer gets immediate feedback. A correct answer marks Lesson 1 complete in this browser.

[![Lesson 1 showing three stores, the two totals and the button to correct Station’s region](evidence/classroom.png)](https://miguelelgallo.github.io/enterprise-graphs/#w01)

The report runs in DuckDB-Wasm in your browser. You can finish without writing SQL. Afterwards, open the graph explanation, try the workplace checklist or edit the query. The [standalone example](labs/stores.sql) reproduces the before and after totals in DuckDB.

## Follow the same number through two more lessons

| Lesson | What you do | Take it with you |
|---|---|---|
| [2 · Which reports need a check?](https://miguelelgallo.github.io/enterprise-graphs/#w02) | Follow the North total into a weekly email and Monday’s slides. Check which copy still shows the old amount. | [Report map](evidence/routes.png) · [Runnable SQL](labs/02_walk.sql) |
| [3 · What does “Sales” mean?](https://miguelelgallo.github.io/enterprise-graphs/#w03) | Compare what each report counts. Decide how to answer a request for “Sales”. | [Comparison](evidence/terms.png) · [Runnable SQL](labs/definitions.sql) · [SKOS glossary](data/glossary.ttl) |

All three lessons include an explanation, a workplace checklist and optional SQL. A correct answer to the practice question saves your progress. [About this course](https://miguelelgallo.github.io/enterprise-graphs/about.html) explains how the examples run.

All examples use fictional data. Use a recent browser with JavaScript and WebAssembly enabled. The first visit downloads about 8 MB of compressed database code. No account or installation is required.

## Review the three lessons

Use the [field guide](https://miguelelgallo.github.io/enterprise-graphs/guide.html) for the weekly plan, further reading and example posts.

To run the companion labs locally, install [uv](https://docs.astral.sh/uv/) and run these commands from the project directory.

```sh
uv run --locked run.py 1
uv run --locked run.py 2
uv run --locked run.py 3
```

[Verification notes](evidence/README.md) · [Build a lesson](AUTHORING.md) · [Teaching materials](publishing/KIT.md)
