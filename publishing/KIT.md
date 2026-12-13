# The publishing kit

## Example post for week 1

**North’s sales report dropped by €400. Every sale was still there.**

Imagine you manage three stores. Harbor sold €600, Station sold €400 and Market sold €250. Your weekly report adds up the stores marked North.

Someone marked Station as North by mistake. You correct its region to South and run the same report again.

| Stores marked North | North report | All stores |
|---|---:|---:|
| Harbor and Station | €1,000 | €1,250 |
| Harbor | €600 | €1,250 |

Where did the €400 go? Station’s sales now count toward South.

If I drew a graph of the report, I’d draw two arrows pointing into it. One comes from the sales records. The other comes from the store list. Both are dependencies. If you leave out that second arrow, you might spend all morning checking sales amounts that were right all along.

[Try it in your browser](https://miguelelgallo.github.io/enterprise-graphs/#w01). The stores are fictional. The query runs in DuckDB.

Which list decides what counts in one of your reports?

## Before sharing

- Share the [browser lesson](https://miguelelgallo.github.io/enterprise-graphs/#w01) and [standalone SQL](../labs/stores.sql). Run `uv run --locked run.py 1` to check the totals.
- Use the [before and after image](week-01.png). Suggested alt text — Moving Station to South reduces the North total from €1,000 to €600. All stores still total €1,250.
- For a technical source, see [how OpenLineage represents filters](https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/). The example assumes exactly one region per store for the week.

## Example post for week 2

**The report is fixed. What about Monday’s slides?**

This week’s North total changed from €1,000 to €600 when we corrected a store’s region. The weekly email uses the North total. Someone copies the email into Monday’s slides.

North total → Weekly email → Monday slides

That’s a directed path. Follow one arrow and you find the email. Stop there and you miss the slides.

Both are worth checking. In this example, the email already shows €600. The slides still show €1,000.

What about the company summary? It includes all stores. Station’s €400 still counts, whichever region it belongs to.

[Trace the number in your browser](https://miguelelgallo.github.io/enterprise-graphs/#w02) or [run the SQL](../labs/02_walk.sql). The example uses fictional reports.

Where does someone on your team still copy numbers by hand?

## Example post for week 3

**Two reports say “Sales”. One shows €600. The other shows €1,250.**

They cover the same week and both are right.

The weekly email counts stores in North. That’s Harbor, with €600. The company summary adds Station’s €400 and Market’s €250.

“Sales” is a label. A definition tells you what counts. I’d give these two figures separate names in a glossary and keep “Sales” as a way to find both.

[Compare the two reports](https://miguelelgallo.github.io/enterprise-graphs/#w03) or [run the SQL](../labs/definitions.sql). The stores are fictional.

If someone asked for sales today, which detail would you need before you could answer?

## Reusable short-post structure

1. Open with one observable discrepancy and the person who needs to resolve it.
2. Show the smallest input and result, including units, grain and time window.
3. Name one concept and explain what it lets you distinguish.
4. Give one command, a versioned link and the expected output.
5. Break one assumption. Report what changed, what stayed fixed and what remains unknown.
6. Ask readers to try a specific variation. Record replies that expose a faulty assumption.
