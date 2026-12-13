# Enterprise graphs, one question at a time

Explore ontologies and knowledge graphs for enterprise data platforms through 16 runnable labs. Begin with a three-order SQL example and finish with an impact report for a change reviewer.

**Start with [the 16-week field guide](https://miguelelgallo.github.io/enterprise-graphs/)** or open [the weekly plan](PLAN.md) as Markdown. Read the [research brief](RESEARCH.md) for the architecture decisions, evidence and primary sources. The [posting kit](publishing/KIT.md) includes the first short post, a shareable image and a reusable editorial routine.

Open [the eligibility demo](https://miguelelgallo.github.io/enterprise-graphs/publishing/filter.html) in a browser. Click v2. The order total stays fixed and eligible value falls €400. The single HTML file works offline. The controls use JavaScript and the page includes a separate DuckDB query for verification.

## Run one week

[Download the ZIP](https://github.com/MiguelElGallo/enterprise-graphs/archive/refs/heads/main.zip) and extract it, or clone this repository. Run commands in the project folder. With [uv](https://docs.astral.sh/uv/) installed, the first invocation downloads the locked packages and Python 3.12 if needed. No warehouse, Docker, credentials or model API are required.

```sh
uv run --locked run.py 1
uv run --locked run.py 7
uv run --locked run.py all
```

Replace the number with any week from 1 to 16. A fresh process works for every week. Each run compares results with expected answers. [Example output](evidence/run.txt) includes the local benchmark. Its timings will vary. To run only the opening example, a DuckDB CLI is enough.

```sh
duckdb < labs/01_filter.sql
```

## How to explore

- Pick a weekly question. Predict the answer and run the unchanged lab. Make a separate copy before trying the variations. Some changes intentionally fail an assertion. Explain the new result before changing any expectation.
- [data](data/) contains small invented inputs. [labs](labs/) holds the numbered SQL and Python examples, a SHACL shape and a SPARQL query. [common.py](common.py) constructs graphs from local files. [run.py](run.py) dispatches the labs and checks SQL answers.
- The [tracker](publishing/tracker.csv) is blank for your dates and publication records. [The PNG](publishing/week-01.png) is rendered from [editable HTML](publishing/week-01.html).
- [Verification notes](evidence/README.md) describe the checks. [build_guide.py](build_guide.py) regenerates the reading guide from the Markdown and regenerates the PNG using local Chrome. It is optional. Run it with `uv run --locked --group guide python build_guide.py`. The tracker is created only when absent.

## Scope

All inputs are synthetic. Vendor-shaped files are reduced teaching fragments. They are neither complete exchange documents nor exports from live services. Identifiers, relationships and review policies are examples. Week 15 runs a local DuckDB microbenchmark. The capstone requests human review and cannot determine that a change is safe.
