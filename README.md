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
| [2 · Which reports need a check?](https://miguelelgallo.github.io/enterprise-graphs/#w02) | Follow the North total into a weekly email and Monday’s slides. Decide whether to check a new briefing. | [Report map](evidence/routes.png) · [Runnable SQL](labs/02_walk.sql) |
| [3 · What does “Sales” mean?](https://miguelelgallo.github.io/enterprise-graphs/#w03) | Compare what each report counts. Decide how to answer a request for “Sales”. | [Comparison](evidence/terms.png) · [Runnable SQL](labs/definitions.sql) · [SKOS glossary](data/glossary.ttl) |

All three lessons include an explanation, a workplace checklist and optional SQL. A correct answer to the practice question saves your progress. [About this course](https://miguelelgallo.github.io/enterprise-graphs/about.html) explains how the examples run.

All examples use fictional data. Use a recent browser with JavaScript and WebAssembly enabled. The first visit downloads about 8 MB of compressed database code. No account or installation is required.

Lesson 4 introduces an editable SQL workspace. Try **Run SQL**, follow the exercise and run your edit. **Load solution** inserts a worked example. **Reset** restores the starter SQL.

## Choose a question

| Module | Interactive lessons |
|---|---|
| Graph foundations | [01 Which stores count?](https://miguelelgallo.github.io/enterprise-graphs/#w01) · [02 Which reports need a check?](https://miguelelgallo.github.io/enterprise-graphs/#w02) · [03 What does “Sales” mean?](https://miguelelgallo.github.io/enterprise-graphs/#w03) · [04 RDF identity](https://miguelelgallo.github.io/enterprise-graphs/#w04) |
| Modeling meaning | [05 Inference](https://miguelelgallo.github.io/enterprise-graphs/#w05) · [06 Validation](https://miguelelgallo.github.io/enterprise-graphs/#w06) · [07 SPARQL paths](https://miguelelgallo.github.io/enterprise-graphs/#w07) · [08 Property graphs](https://miguelelgallo.github.io/enterprise-graphs/#w08) |
| Platform evidence | [09 Provenance](https://miguelelgallo.github.io/enterprise-graphs/#w09) · [10 Column lineage](https://miguelelgallo.github.io/enterprise-graphs/#w10) · [11 Catalog identity](https://miguelelgallo.github.io/enterprise-graphs/#w11) · [12 Time](https://miguelelgallo.github.io/enterprise-graphs/#w12) |
| Enterprise decisions | [13 Supply chains](https://miguelelgallo.github.io/enterprise-graphs/#w13) · [14 Visibility](https://miguelelgallo.github.io/enterprise-graphs/#w14) · [15 Fan-out](https://miguelelgallo.github.io/enterprise-graphs/#w15) · [16 Change review](https://miguelelgallo.github.io/enterprise-graphs/#w16) |

Read the [research brief](RESEARCH.md) for enterprise architecture trade-offs or the [field guide](https://miguelelgallo.github.io/enterprise-graphs/guide.html) for a weekly study plan. [Try the eligibility calculator](https://miguelelgallo.github.io/enterprise-graphs/publishing/filter.html) to experiment without editing SQL.

## Go deeper

The browser examples illustrate reasoning, validation and path semantics in SQL. The [companion labs](labs/) use RDFLib, OWL RL, pySHACL, SPARQL, NetworkX and DuckDB for the corresponding native examples. Vendor metadata is illustrative. The scale experiment uses 10,000 edges per tree in the browser and one million in the local benchmark.

To run the optional companions, install [uv](https://docs.astral.sh/uv/), [download the ZIP](https://github.com/MiguelElGallo/enterprise-graphs/archive/refs/heads/main.zip), extract it and open the project folder in a terminal.

```sh
uv run --locked run.py 5
uv run --locked run.py all
```

[Verification notes](evidence/README.md) · [Build a lesson](AUTHORING.md) · [Teaching and publishing materials](publishing/KIT.md) · [Third-party notices](assets/NOTICES.txt)
