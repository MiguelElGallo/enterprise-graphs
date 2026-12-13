# Enterprise graphs, one question at a time

**A three-week introduction to enterprise graphs**

Use one sales report to explore three questions. What decides which stores count? Where else might someone have copied the total? What do two reports mean when they say “Sales”?

[Open the browser classroom](https://miguelelgallo.github.io/enterprise-graphs/). You can complete each lesson without writing SQL. The examples use fictional data. To repeat the calculations locally, install [uv](https://docs.astral.sh/uv/) and run the companion commands from the project directory.

## Your weekly routine

Allow about four hours each week for the lesson, experiment and post.

| When | Work | Evidence to keep |
|---|---|---|
| Monday · 45 min | Read the linked section. Write your prediction before running anything. | One question, one sentence defining the new term |
| Tuesday · 75 min | Run the lab. Change one input in a copy. Explain any failed assertion. | Original output, changed output, reason for the difference |
| Wednesday · 45 min | Draw the smallest example that explains the result. Check the source against your claim. | One table, diagram or screenshot with alt text |
| Thursday · 45 min | Write 150–250 words for a short post. Give the command and a business consequence. | Draft plus a link to the runnable files |
| Friday · 30 min | Re-run from a clean copy. Publish when the result and limits are clear. Ask a reader to try a variation. | Exact version, public link, corrections, reader results |

See the [posting kit](publishing/KIT.md) for a worked example for each lesson.

## The series at a glance

| Week | One idea | What readers can take away |
|---|---|---|
| [01](#w01) | Report dependencies | A working sales report and a checklist for investigating changes |
| [02](#w02) | Directed paths | A map showing where a corrected number might still appear |
| [03](#w03) | Business vocabulary | A glossary and an example that calculates two meanings of “Sales” |

## What changed?

<a id="w01"></a>

### 01 · Which stores count?

You manage North. Someone listed Station under North even though the store belongs to South. Your weekly report counts every store marked North.

**[Open the report](https://miguelelgallo.github.io/enterprise-graphs/#w01)** and select **Move Station to South**. Compare the two totals. Then answer the question about Harbor.

**Check your reasoning.** North drops from €1,000 to €600. Station’s €400 now counts toward South. All three stores still sold €1,250. A report needs both the sales amounts and a way to choose the stores. Each is a dependency.

**Try it at work.** Pick a report. Draw one arrow from the records that supply the amounts and another from the list that decides what counts. Which list would you check first if a store went missing?

**Reproduce the result** with [the SQL file](labs/stores.sql) or `uv run --locked run.py 1`. Read about [joining the two tables in DuckDB](https://duckdb.org/docs/stable/sql/query_syntax/from) and [recording a filter in OpenLineage](https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/).

**Post** the before and after totals. Ask readers which records they would check if North looked wrong again.

<a id="w02"></a>

### 02 · Which reports need a check?

You corrected Station’s region. The North report for the same week now shows €600 instead of €1,000. Someone may have copied the earlier total.

**[Check the email and slides](https://miguelelgallo.github.io/enterprise-graphs/#w02)**. Start with the total that changed. Follow its arrows down to the reports that use it. Which copy still shows €1,000?

**Check your reasoning.** Station’s €400 counts in company sales whether the store is in North or South. Only the North total changed. Its directed path leads to the weekly email and then to Monday’s slides. Check both copies. The email already shows €600. The slides still show €1,000 and need an update.

**Try it at work.** Find one number copied into slides from an email or spreadsheet. Record every step between the source and the presentation.

**Reproduce the result** with [the recursive SQL](labs/02_walk.sql) or `uv run --locked run.py 2`. Change the starting point to All stores. Read about [following paths in DuckDB](https://duckdb.org/docs/stable/sql/query_syntax/with).

**Post** the chain of arrows. Ask readers which copies a data catalog might miss.

<a id="w03"></a>

### 03 · What does “Sales” mean?

The weekly email shows €600. The company summary shows €1,250. Both use the label “Sales” for the same week.

**[Compare the definitions](https://miguelelgallo.github.io/enterprise-graphs/#w03)**. Reveal the stores behind each figure. What question would you ask before sending someone a sales number?

**Check your reasoning.** North sales include only Harbor. Company sales include all three stores. Station and Market account for the €650 difference. In Lesson 1 the €400 change compared the same report before and after the correction.

**Try it at work.** Choose a label that appears on two dashboards. Write a definition for each figure, including the time period, unit and rule for what counts. Ask the report owners to confirm both.

**Reproduce the result** with [the lookup query](labs/definitions.sql). Run `uv run --locked run.py 3` to check the [glossary](data/glossary.ttl) against the query using [Python](labs/03_terms.py). Read about [preferred and alternative names in SKOS](https://www.w3.org/TR/skos-primer/#seclabel).

**Post** the two definitions beside their totals. Ask readers which words they would add to make each title clear.
