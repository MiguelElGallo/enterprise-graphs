# Enterprise Graphs

**[Start lesson 1 in your browser →](https://miguelelgallo.github.io/enterprise-graphs/#w01)**

Why did an order metric fall €400 when every order was still there? Follow the missing dependency through 16 hands-on lessons on ontologies and knowledge graphs for enterprise data platforms.

[![Lesson 1 showing an editable SQL query and two revisions of the order metric](evidence/classroom.png)](https://miguelelgallo.github.io/enterprise-graphs/#w01)

## Take your first lesson

1. Read the question and inspect the input tables. Predict the answer.
2. Select **Run SQL**. DuckDB-Wasm runs a real query in your browser. Compare the output to the explanation. Open **How to read this query** for a walkthrough.
3. Try the exercise. Edit the SQL and run it again. **Load solution** inserts a worked example. **Reset** restores the starter SQL.
4. Follow a reading link or move to the next lesson. Completion marks stay in this browser. Edits last while the tab stays open.

There is no sign-in or local installation. A recent browser with WebAssembly and JavaScript is required. The initial download includes about 8 MB of compressed database code. The examples use synthetic data. Basic familiarity with tables and SQL helps.

## Choose a question

| Module | Interactive lessons |
|---|---|
| Graph foundations | [01 Filters](https://miguelelgallo.github.io/enterprise-graphs/#w01) · [02 Traversal](https://miguelelgallo.github.io/enterprise-graphs/#w02) · [03 Vocabulary](https://miguelelgallo.github.io/enterprise-graphs/#w03) · [04 RDF identity](https://miguelelgallo.github.io/enterprise-graphs/#w04) |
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
