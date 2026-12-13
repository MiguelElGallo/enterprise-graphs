# The publishing kit

## Example post for week 1

**Eligible order value fell €400. Every order was still there.**

How can a data team explain that difference? Start with three orders and a list of eligible accounts.

| | All orders | Eligible orders |
|---|---:|---:|
| Accounts A and B qualify | €1,250 | €1,000 |
| Only A qualifies | €1,250 | €600 |

Account B placed a €400 order. Removing B from the list changed which rows entered the sum. Nobody edited the order.

That gives me two different relationships to record. The orders table supplies the euros. The eligibility list decides which euros count.

The distinction matters when someone asks whether changing a table could affect a dashboard. A map that follows only the amount column misses part of the answer.

[Try the interactive example](https://miguelelgallo.github.io/enterprise-graphs/publishing/filter.html). Switch from v1 to v2, then include account C. Can you predict the new total?

You can also run the three-order example in DuckDB with `duckdb < labs/01_filter.sql`.

These are synthetic records. [Week 2](https://miguelelgallo.github.io/enterprise-graphs/#w02) follows these relationships to find which dashboards warrant a closer look.

**When a metric moves unexpectedly, where does your team look for changes to the inclusion rules?**

## Before sharing

- Share the [standalone browser demo](filter.html) and [the SQL](../labs/01_filter.sql). Check access from a signed-out browser. For plain-text platforms, render the two table rows as short lines.
- Use [the before/after image](week-01.png) for the feed. Suggested alt text — Three orders total €1,250 in both revisions. Removing account B from eligibility lowers the included sum from €1,000 to €600.
- For a source note, link to [Snowflake’s filter-only limitation](https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage) and [the OpenLineage column facet](https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/). Keep product behavior separate from the local SQL result.
- The v2 plus C answer is €850. If someone asks about duplicates, point to EXISTS. A join that returns multiple matches per order can inflate the sum.

## Reusable short-post structure

1. Open with one observable discrepancy and the person who needs to resolve it.
2. Show the smallest input and result, including units, grain and time window.
3. Name one concept and explain what it lets you distinguish.
4. Give one command, a versioned link and the expected output.
5. Break one assumption. Report what changed, what stayed fixed and what remains unknown.
6. Ask readers to try a specific variation. Record replies that expose a faulty assumption.

## Four longer pieces

| After | Working title | Evidence to assemble |
|---|---|---|
| 04 | Why the board and operations disagree about sales | Before/after sums, dependency routes, glossary and record IDs |
| 08 | Three things a graph can tell you about a metric | A deduction, a failed check and a path with supporting evidence |
| 12 | Why a catalog cannot tell the whole history of a number | Manifest diff, filter facet, namespaced rows and January replay |
| 16 | What I would want to see before approving a data change | A transfer case, the visibility test, fan-out measurements and review packet |

## Quality bar

Use the [tracker](tracker.csv) to record actual dates, version, result, public URL and feedback. Keep drafts and published posts distinct. Score each release on reproducibility, explanation and scope. Could a fresh reader run it? Can they explain a failed case? Is every claim identifiable as a documented feature, a local observation or a proposal? Delay claims that fail those checks.

A useful reply is a successful reproduction, a counterexample or a request to apply the method to an unfamiliar dataset. At weeks 4, 8 and 12, use these signals to decide where to spend extra time.
