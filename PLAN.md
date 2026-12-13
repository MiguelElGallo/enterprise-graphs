# Enterprise graphs, one question at a time

**A 16-week learning and publishing plan for data engineers, platform architects and analytics leads**

Start with a number that changed. Follow it through the systems that produced it. Finish with a small tool that gives a person enough evidence to review a proposed change.

**The first commitment is four weeks.** That gives you a complete short series on a metric, its dependencies, the language people use and the identities behind the data. Continue into formal reasoning when you can explain each example from memory. Each lab also runs independently.

## Run the labs

[Open the browser classroom](https://miguelelgallo.github.io/enterprise-graphs/). Each lesson includes its own DuckDB database, starter SQL and a checked exercise. Local setup is optional. The commands below run the companion labs.

[Download the project ZIP](https://github.com/MiguelElGallo/enterprise-graphs/archive/refs/heads/main.zip) and extract it, or [clone the repository](https://github.com/MiguelElGallo/enterprise-graphs). Install [uv](https://docs.astral.sh/uv/), open a terminal in the project folder and run `uv run --locked run.py 1`. Replace 1 with any week number or `all`. The first run downloads Python and the locked dependencies as needed. All data is synthetic. No cloud account is required.

## Your weekly routine

Allow about four hours. Reserve an extra hour for weeks 5, 11 and 15. Use week numbers so you can start any Monday.

| When | Work | Evidence to keep |
|---|---|---|
| Monday · 45 min | Read the linked section. Write your prediction before running anything. | One question, one sentence defining the new term |
| Tuesday · 75 min | Run the lab. Change one input in a copy. Explain any failed assertion. | Original output, changed output, reason for the difference |
| Wednesday · 45 min | Draw the smallest example that explains the result. Check the source against your claim. | One table, diagram or screenshot with alt text |
| Thursday · 45 min | Write 150–250 words for a short post. Give the command and a business consequence. | Draft plus a link to the runnable files |
| Friday · 30 min | Re-run from a clean copy. Publish when the result and limits are clear. Ask a reader to try a variation. | Exact version, public link, corrections, reader results |

For a longer article every fourth week, combine the preceding experiments into one decision story. Skip the article if it would replace the working example. Start with the [posting kit](publishing/KIT.md). Read the [research brief](RESEARCH.md) as needed.

## The series at a glance

| Week | One idea | What readers can take away |
|---|---|---|
| [01](#w01) | Report dependencies | A working sales report and a checklist for investigating changes |
| [02](#w02) | Directed paths | A map showing where a corrected number might still appear |
| [03](#w03) | Business vocabulary | A glossary and an example that calculates two meanings of “Sales” |
| [04](#w04) | Entity identity | An RDF identifier and round-trip test |
| [05](#w05) | Ontology inference | An OWL rule demonstration with three deductions |
| [06](#w06) | Data validation | A reusable SHACL owner check |
| [07](#w07) | Path queries | A SPARQL report of dashboards and metric owners |
| [08](#w08) | Relationship evidence | A property graph with parallel evidence and a shortest path |
| [09](#w09) | Provenance | A comparison of dbt dependencies and run evidence |
| [10](#w10) | Column lineage | An OpenLineage filter and aggregation mapper |
| [11](#w11) | Cross-platform identity | Two example metadata readers with unresolved records |
| [12](#w12) | Historical truth | A two-date SQL query for ownership corrections |
| [13](#w13) | Supply chain traceability | A parcel trace that avoids double counting |
| [14](#w14) | Visibility | A test showing why the order of filtering matters |
| [15](#w15) | Scale and skew | A configurable three-shape microbenchmark |
| [16](#w16) | Change review | A JSON report with two reasons to pause |

## Act 1 · What changed?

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

**[Trace the North total](https://miguelelgallo.github.io/enterprise-graphs/#w02)**. Read each arrow from left to right. Where does Monday’s presentation get its number?

**Check your reasoning.** The North total goes into the weekly email. The slides use that email. Check both. The company summary uses all stores, so this correction leaves its total unchanged. A directed path shows where to look. Open the reports to see which figures they actually contain.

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

<a id="w04"></a>

### 04 · Is customer 42 the same in billing and CRM?

**Learn** RDF triples, identifiers, literals and Turtle syntax. Two source records can describe one real company. A matching name is insufficient evidence.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w04)** · Companion lab `uv run --locked run.py 4` with the [identifier builder](labs/04_identity.py). Read the [model](data/model.ttl) aloud as sentences. Serialize and load it again.

**Check** that renaming CRM 42 leaves billing 42 unchanged. Try a local ID containing a slash. Then remove the source system from the key and explain the collision.

**Post** two labels and two stable identifiers. Write down who can approve a cross-system match, and how to undo it. Avoid claiming distinct IRIs prove different real people.

**Read** [RDF Primer, section 3](https://www.w3.org/TR/rdf11-primer/) and [OWL 2 Primer on individuals](https://www.w3.org/TR/owl2-primer/).

**First checkpoint** — Can a colleague explain the €400 difference, find the two dashboards and reject a false identity match? Turn those answers into your first longer article.

## Act 2 · What does the model let us conclude?

<a id="w05"></a>

### 05 · Can the graph answer a question we never stored?

**Learn** classes, subclasses, subproperties and inverses. The model says filters is a specialized form of influences. It also says dependsOn is its inverse.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w05)** · Companion lab `uv run --locked run.py 5` with [OWL RL inference](labs/05_infer.py). Write the three predicted triples before looking at the output.

**Check** that eligibleTotal becomes an Asset and depends on eligibility. Board has an indirect path to the input. The rule set does not infer a direct dependency for it. Remove the inverse axiom to see which conclusion disappears.

**Post** a two-column assertion versus deduction example. Ask whether ownership should imply influence. A rule applies everywhere its premises hold.

**Read** [RDF Schema, section 3](https://www.w3.org/TR/rdf-schema/) and [OWL 2 profiles, RL](https://www.w3.org/TR/owl2-profiles/).

<a id="w06"></a>

### 06 · Can an unowned metric pass a release check?

**Learn** why missing knowledge and failed validation answer different questions. Our example organization chooses exactly one accountable team per metric.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w06)** · Companion lab `uv run --locked run.py 6` with the [SHACL shape](labs/06_owner.ttl) and [four test cases](labs/06_validate.py). Validation uses the asserted graph without extra inference.

**Check** missing, multiple, wrong-type and valid owners. Only Finance alone passes. Add a second valid Team and use two teams to isolate the maximum-count violation.

**Post** the smallest failing record, the report and the repair. Ask when joint accountability would require a different rule.

**Read** [SHACL cardinality and class constraints](https://www.w3.org/TR/shacl/) together with [OWL on incomplete information](https://www.w3.org/TR/owl2-primer/).

<a id="w07"></a>

### 07 · Which dashboards depend on eligibility, and who owns the metric?

**Learn** SPARQL triple patterns, alternatives and repeated paths. Separate the metric owner from the dashboard owner.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w07)** · Companion lab `uv run --locked run.py 7` with the [query](labs/07_impact.rq) and [test](labs/07_query.py). Trace the plus sign in the path with a pencil.

**Check** board and forecast both point to Finance through the metric. Ops is excluded. Removing the filter edge empties the result. Remove just one dashboard edge and look for the other path.

**Post** the exact query and its two-row answer. Ask what an empty result actually establishes. Explain that the owner join can also remove matches.

**Read** [SPARQL 1.1, section 9](https://www.w3.org/TR/sparql11-query/).

<a id="w08"></a>

### 08 · When do you need the paths themselves?

**Learn** how property graphs attach attributes to relationships and allow independent evidence records. Contrast an endpoint question with a request for a witness path.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w08)** · Companion lab `uv run --locked run.py 8` with the [NetworkX projection](labs/08_paths.py). Compare to week 7. Two records support one dependency. Collapse them only for the path calculation.

**Check** two dashboards agree across both representations. Board has two distinct node routes. Remove the direct route and print the longer one. Keep the two evidence records for audit.

**Post** the same question answered twice and the one extra detail each implementation needs. This is an in-memory model comparison. No database performance claim follows.

**Read** [property graph concepts](https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/) and [MultiDiGraph](https://networkx.org/documentation/stable/reference/classes/multidigraph.html).

**Second checkpoint** — Explain one inferred fact, one failed constraint and one path. Rebuild the smallest possible example of each. Use those three examples for an article on what an ontology adds.

## Act 3 · Where did the evidence come from?

<a id="w09"></a>

### 09 · A dbt parent appears in the manifest. Did this run use it?

**Learn** the difference between design dependencies, an execution and the data versions it used. PROV-O gives those roles precise names.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w09)** · Companion lab `uv run --locked run.py 9` with the [manifest fragment](data/manifest_excerpt.json), [run graph](data/run.ttl) and [comparison](labs/09_evidence.py).

**Check** two sources overlap. The audit check is only declared in this sample. Add it as an observed input with the corresponding ID. Explain why incomplete telemetry could produce the original gap.

**Post** a three-column comparison of declared, observed and unresolved evidence. Ask what to investigate before deleting an apparently unused dependency.

**Read** [dbt manifest contents](https://docs.getdbt.com/reference/artifacts/manifest-json), [PROV-O starting points](https://www.w3.org/TR/prov-o/) and [Meta’s collection techniques](https://engineering.fb.com/2025/01/22/security/how-meta-discovers-data-flows-via-lineage-at-scale/).

<a id="w10"></a>

### 10 · How do we keep the filter from disappearing?

**Learn** how an OpenLineage column facet can distinguish a value contribution from a filter condition.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w10)** · Companion lab `uv run --locked run.py 10` with the [facet fragment](data/columnLineage_excerpt.json) and [mapping](labs/10_indirect.py).

**Check** that DIRECT aggregation and INDIRECT filter reconstruct the two input edges. Remove the indirect input. The expected-edge comparison should fail. Ask where a JOIN subtype would belong.

**Post** the two JSON records beside the week 1 discrepancy. Explain that a format can encode evidence a specific producer might omit. The teaching example omits join keys and dataset-wide influences.

**Read** [OpenLineage field transformations and dataset-level lineage](https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/).

<a id="w11"></a>

### 11 · When two catalogs say orders, should we merge them?

**Learn** identity boundaries, visibility and incomplete coverage across Snowflake and Unity Catalog.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w11)** · Companion lab `uv run --locked run.py 11` with [two export readers](labs/11_sources.py), [Snowflake-shaped rows](data/snowflake_excerpt.csv) and [Databricks-shaped rows](data/databricks_excerpt.csv).

**Check** two namespaced edges survive. One masked object and one path-only input need separate handling. Add a second masked row. Never collapse all asterisks into a shared asset.

**Post** a mapping table with columns for source, identifier, missing evidence and next check. Label the rows synthetic. Save any live comparison for a separately verified follow-up.

**Read** the [Snowflake function output and usage notes](https://docs.snowflake.com/en/sql-reference/functions/get_lineage-snowflake-core) and [Databricks system tables](https://docs.databricks.com/aws/en/admin/system-tables/lineage).

<a id="w12"></a>

### 12 · Who owned this metric on January 15?

**Learn** valid time and record time. A February correction can change our current understanding of January.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w12)** · Companion lab `uv run --locked run.py 12` with the [bitemporal SQL example](labs/12_time.sql). Draw two timelines before running it.

**Check** January 15 as known on January 20 yields Finance. As known on February 1 it yields Sales. For February 1 itself, Finance owns it. Replace one exclusive end with an inclusive end to expose a boundary error.

**Post** the three questions with both dates written out. Explain why an audit replay needs a knowledge date.

**Read** [Fowler on bitemporal history](https://martinfowler.com/articles/bitemporal-history.html) and [OWL-Time on intervals](https://www.w3.org/TR/owl-time/).

**Third checkpoint** — For a single edge, explain who asserted it, which run supports it, when it applied, when you learned it and which blind spots remain. Mark every unknown.

## Act 4 · Would the answer hold up in an enterprise?

<a id="w13"></a>

### 13 · Which shipments contain material from Mill 7?

**Learn** to transfer the method to an operational domain. Identify suppliers, batches, kits and parcels. Require an admissible sequence of relationships.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w13)** · Companion lab `uv run --locked run.py 13` with the [supply records](data/supply.csv) and [SPARQL query](labs/13_supply.py).

**Check** two kits point to Parcel1. Parcel2 shares a depot through a different kit and stays excluded. Add BatchA to Kit3 and predict the new set. Count parcels separately from kits.

**Post** the trace and the false lead. Ask which extra lot, quantity and time records a real investigation would need. This is a training exercise.

**Read** [industry graph use cases](https://research.google/pubs/industry-scale-knowledge-graphs-lessons-and-challenges/) and [Siemens’ cross-domain examples](https://www.siemens.com/en-us/solutions/data-analytics-artificial-intelligence/knowledge-graphs/).

<a id="w14"></a>

### 14 · Can a visible answer reveal a hidden connection?

**Learn** a policy under which each intermediate node must also be visible. A visible endpoint alone does not establish a permitted path.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w14)** · Companion lab `uv run --locked run.py 14` with the [visibility experiment](labs/14_scope.py) using synthetic data.

**Check** filtering only the final list produces one extra endpoint. Apply the visibility rule before traversal. Add a separate allowed route to the public report and explain why it can now appear.

**Post** the two counts and a policy statement. Do not publish real restricted paths. This example does not implement a production authorization system.

**Read** the distinction between traversing and reading properties in [Neo4j’s operations manual](https://neo4j.com/docs/operations-manual/current/authentication-authorization/privileges-reads/).

<a id="w15"></a>

### 15 · One million edges. How much work is three hops?

**Learn** fan-out, selectivity and the cost of choosing the wrong workload. Fix the edge count and vary the graph shape.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w15)** · Companion lab `uv run --locked run.py 15` with the [benchmark](labs/15_scale.py). Repeat with `EDGES=100000 uv run --locked run.py 15`.

**Check** the million-edge chain, binary tree and star reach 3, 14 and 1,000,000 nodes from the root. Record five warm timings, the median and the engine version. Try a leaf as the start.

**Post** counts first, then timings and hardware. Discuss skew, concurrency and updates as open questions. These are local trees with unique paths. A cyclic graph needs different handling.

**Read** [LDBC Social Network Benchmark workloads](https://ldbcouncil.org/benchmarks/snb/) to see what the experiment leaves out.

<a id="w16"></a>

### 16 · What evidence belongs in a change review?

**Learn** to combine measurement, model validation and impact analysis in an actionable report.

**[Run in the browser](https://miguelelgallo.github.io/enterprise-graphs/#w16)** · Companion lab `uv run --locked run.py 16` with the [review generator](labs/16_decision.py). Compare the [recorded output](evidence/run.txt) with your own.

**Check** the €400 decrease, Finance and two dashboards. Removing ownership or the only filter link triggers a hold. Remove only the forecast links to demonstrate a remaining weakness. Partial coverage can still produce a plausible answer.

**Post** the JSON report and the two hold cases. State what a reviewer must still verify, including missing producers, freshness and permissions. Ask readers which evidence would change their decision.

**Read** [Meta’s experience with lineage signals](https://engineering.fb.com/2025/01/22/security/how-meta-discovers-data-flows-via-lineage-at-scale/) and [the industrial ontology mapping study](https://www.cs.ox.ac.uk/files/7414/main-iswc15.pdf).

**Final checkpoint** — Hand the package to someone who has never seen it. Can they reproduce the result, change a rule, predict which test fails and explain where the graph stops helping? Use their first stumbling block to choose the next post.
