# Draft lessons for future review

These planning notes are for maintainers. The classroom lists only the IDs in `published.json`.

### 04 · Is customer 42 the same in billing and CRM?

**Learn** RDF triples, identifiers, literals and Turtle syntax. Two source records can describe one real company. A matching name is insufficient evidence.

Companion lab `uv run --locked run.py 4` with the identifier builder (`labs/04_identity.py`). Read the model (`data/model.ttl`) aloud as sentences. Serialize and load it again.

**Check** that renaming CRM 42 leaves billing 42 unchanged. Try a local ID containing a slash. Then remove the source system from the key and explain the collision.

**Post** two labels and two stable identifiers. Write down who can approve a cross-system match, and how to undo it. Avoid claiming distinct IRIs prove different real people.

**Read** [RDF Primer, section 3](https://www.w3.org/TR/rdf11-primer/) and [OWL 2 Primer on individuals](https://www.w3.org/TR/owl2-primer/).

**First checkpoint** — Can a colleague explain the €400 difference, find the two dashboards and reject a false identity match? Turn those answers into your first longer article.

## Act 2 · What does the model let us conclude?

### 05 · Can the graph answer a question we never stored?

**Learn** classes, subclasses, subproperties and inverses. The model says filters is a specialized form of influences. It also says dependsOn is its inverse.

Companion lab `uv run --locked run.py 5` with OWL RL inference (`labs/05_infer.py`). Write the three predicted triples before looking at the output.

**Check** that eligibleTotal becomes an Asset and depends on eligibility. Board has an indirect path to the input. The rule set does not infer a direct dependency for it. Remove the inverse axiom to see which conclusion disappears.

**Post** a two-column assertion versus deduction example. Ask whether ownership should imply influence. A rule applies everywhere its premises hold.

**Read** [RDF Schema, section 3](https://www.w3.org/TR/rdf-schema/) and [OWL 2 profiles, RL](https://www.w3.org/TR/owl2-profiles/).

### 06 · Can an unowned metric pass a release check?

**Learn** why missing knowledge and failed validation answer different questions. Our example organization chooses exactly one accountable team per metric.

Companion lab `uv run --locked run.py 6` with the SHACL shape (`labs/06_owner.ttl`) and four test cases (`labs/06_validate.py`). Validation uses the asserted graph without extra inference.

**Check** missing, multiple, wrong-type and valid owners. Only Finance alone passes. Add a second valid Team and use two teams to isolate the maximum-count violation.

**Post** the smallest failing record, the report and the repair. Ask when joint accountability would require a different rule.

**Read** [SHACL cardinality and class constraints](https://www.w3.org/TR/shacl/) together with [OWL on incomplete information](https://www.w3.org/TR/owl2-primer/).

### 07 · Which dashboards depend on eligibility, and who owns the metric?

**Learn** SPARQL triple patterns, alternatives and repeated paths. Separate the metric owner from the dashboard owner.

Companion lab `uv run --locked run.py 7` with the query (`labs/07_impact.rq`) and test (`labs/07_query.py`). Trace the plus sign in the path with a pencil.

**Check** board and forecast both point to Finance through the metric. Ops is excluded. Removing the filter edge empties the result. Remove just one dashboard edge and look for the other path.

**Post** the exact query and its two-row answer. Ask what an empty result actually establishes. Explain that the owner join can also remove matches.

**Read** [SPARQL 1.1, section 9](https://www.w3.org/TR/sparql11-query/).

### 08 · When do you need the paths themselves?

**Learn** how property graphs attach attributes to relationships and allow independent evidence records. Contrast an endpoint question with a request for a witness path.

Companion lab `uv run --locked run.py 8` with the NetworkX projection (`labs/08_paths.py`). Compare to week 7. Two records support one dependency. Collapse them only for the path calculation.

**Check** two dashboards agree across both representations. Board has two distinct node routes. Remove the direct route and print the longer one. Keep the two evidence records for audit.

**Post** the same question answered twice and the one extra detail each implementation needs. This is an in-memory model comparison. No database performance claim follows.

**Read** [property graph concepts](https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/) and [MultiDiGraph](https://networkx.org/documentation/stable/reference/classes/multidigraph.html).

**Second checkpoint** — Explain one inferred fact, one failed constraint and one path. Rebuild the smallest possible example of each. Use those three examples for an article on what an ontology adds.

## Act 3 · Where did the evidence come from?

### 09 · A dbt parent appears in the manifest. Did this run use it?

**Learn** the difference between design dependencies, an execution and the data versions it used. PROV-O gives those roles precise names.

Companion lab `uv run --locked run.py 9` with the manifest fragment (`data/manifest_excerpt.json`), run graph (`data/run.ttl`) and comparison (`labs/09_evidence.py`).

**Check** two sources overlap. The audit check is only declared in this sample. Add it as an observed input with the corresponding ID. Explain why incomplete telemetry could produce the original gap.

**Post** a three-column comparison of declared, observed and unresolved evidence. Ask what to investigate before deleting an apparently unused dependency.

**Read** [dbt manifest contents](https://docs.getdbt.com/reference/artifacts/manifest-json), [PROV-O starting points](https://www.w3.org/TR/prov-o/) and [Meta’s collection techniques](https://engineering.fb.com/2025/01/22/security/how-meta-discovers-data-flows-via-lineage-at-scale/).

### 10 · How do we keep the filter from disappearing?

**Learn** how an OpenLineage column facet can distinguish a value contribution from a filter condition.

Companion lab `uv run --locked run.py 10` with the facet fragment (`data/columnLineage_excerpt.json`) and mapping (`labs/10_indirect.py`).

**Check** that DIRECT aggregation and INDIRECT filter reconstruct the two input edges. Remove the indirect input. The expected-edge comparison should fail. Ask where a JOIN subtype would belong.

**Post** the two JSON records beside the week 1 discrepancy. Explain that a format can encode evidence a specific producer might omit. The teaching example omits join keys and dataset-wide influences.

**Read** [OpenLineage field transformations and dataset-level lineage](https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/).

### 11 · When two catalogs say orders, should we merge them?

**Learn** identity boundaries, visibility and incomplete coverage across Snowflake and Unity Catalog.

Companion lab `uv run --locked run.py 11` with two export readers (`labs/11_sources.py`), Snowflake-shaped rows (`data/snowflake_excerpt.csv`) and Databricks-shaped rows (`data/databricks_excerpt.csv`).

**Check** two namespaced edges survive. One masked object and one path-only input need separate handling. Add a second masked row. Never collapse all asterisks into a shared asset.

**Post** a mapping table with columns for source, identifier, missing evidence and next check. Label the rows synthetic. Save any live comparison for a separately verified follow-up.

**Read** the [Snowflake function output and usage notes](https://docs.snowflake.com/en/sql-reference/functions/get_lineage-snowflake-core) and [Databricks system tables](https://docs.databricks.com/aws/en/admin/system-tables/lineage).

### 12 · Who owned this metric on January 15?

**Learn** valid time and record time. A February correction can change our current understanding of January.

Companion lab `uv run --locked run.py 12` with the bitemporal SQL example (`labs/12_time.sql`). Draw two timelines before running it.

**Check** January 15 as known on January 20 yields Finance. As known on February 1 it yields Sales. For February 1 itself, Finance owns it. Replace one exclusive end with an inclusive end to expose a boundary error.

**Post** the three questions with both dates written out. Explain why an audit replay needs a knowledge date.

**Read** [Fowler on bitemporal history](https://martinfowler.com/articles/bitemporal-history.html) and [OWL-Time on intervals](https://www.w3.org/TR/owl-time/).

**Third checkpoint** — For a single edge, explain who asserted it, which run supports it, when it applied, when you learned it and which blind spots remain. Mark every unknown.

## Act 4 · Would the answer hold up in an enterprise?

### 13 · Which shipments contain material from Mill 7?

**Learn** to transfer the method to an operational domain. Identify suppliers, batches, kits and parcels. Require an admissible sequence of relationships.

Companion lab `uv run --locked run.py 13` with the supply records (`data/supply.csv`) and SPARQL query (`labs/13_supply.py`).

**Check** two kits point to Parcel1. Parcel2 shares a depot through a different kit and stays excluded. Add BatchA to Kit3 and predict the new set. Count parcels separately from kits.

**Post** the trace and the false lead. Ask which extra lot, quantity and time records a real investigation would need. This is a training exercise.

**Read** [industry graph use cases](https://research.google/pubs/industry-scale-knowledge-graphs-lessons-and-challenges/) and [Siemens’ cross-domain examples](https://www.siemens.com/en-us/solutions/data-analytics-artificial-intelligence/knowledge-graphs/).

### 14 · Can a visible answer reveal a hidden connection?

**Learn** a policy under which each intermediate node must also be visible. A visible endpoint alone does not establish a permitted path.

Companion lab `uv run --locked run.py 14` with the visibility experiment (`labs/14_scope.py`) using synthetic data.

**Check** filtering only the final list produces one extra endpoint. Apply the visibility rule before traversal. Add a separate allowed route to the public report and explain why it can now appear.

**Post** the two counts and a policy statement. Do not publish real restricted paths. This example does not implement a production authorization system.

**Read** the distinction between traversing and reading properties in [Neo4j’s operations manual](https://neo4j.com/docs/operations-manual/current/authentication-authorization/privileges-reads/).

### 15 · One million edges. How much work is three hops?

**Learn** fan-out, selectivity and the cost of choosing the wrong workload. Fix the edge count and vary the graph shape.

Companion lab `uv run --locked run.py 15` with the benchmark (`labs/15_scale.py`). Repeat with `EDGES=100000 uv run --locked run.py 15`.

**Check** the million-edge chain, binary tree and star reach 3, 14 and 1,000,000 nodes from the root. Record five warm timings, the median and the engine version. Try a leaf as the start.

**Post** counts first, then timings and hardware. Discuss skew, concurrency and updates as open questions. These are local trees with unique paths. A cyclic graph needs different handling.

**Read** [LDBC Social Network Benchmark workloads](https://ldbcouncil.org/benchmarks/snb/) to see what the experiment leaves out.

### 16 · What evidence belongs in a change review?

**Learn** to combine measurement, model validation and impact analysis in an actionable report.

Companion lab `uv run --locked run.py 16` with the review generator (`labs/16_decision.py`). Compare the [recorded output](evidence/run.txt) with your own.

**Check** the €400 decrease, Finance and two dashboards. Removing ownership or the only filter link triggers a hold. Remove only the forecast links to demonstrate a remaining weakness. Partial coverage can still produce a plausible answer.

**Post** the JSON report and the two hold cases. State what a reviewer must still verify, including missing producers, freshness and permissions. Ask readers which evidence would change their decision.

**Read** [Meta’s experience with lineage signals](https://engineering.fb.com/2025/01/22/security/how-meta-discovers-data-flows-via-lineage-at-scale/) and [the industrial ontology mapping study](https://www.cs.ox.ac.uk/files/7414/main-iswc15.pdf).

**Final checkpoint** — Hand the package to someone who has never seen it. Can they reproduce the result, change a rule, predict which test fails and explain where the graph stops helping? Use their first stumbling block to choose the next post.

## Four longer pieces

| After | Working title | Evidence to assemble |
|---|---|---|
| 04 | Why two reports can disagree about sales | Before/after sums, dependency routes, glossary and record IDs |
| 08 | Three things a graph can tell you about a metric | A deduction, a failed check and a path with supporting evidence |
| 12 | Why a catalog cannot tell the whole history of a number | Manifest diff, filter facet, namespaced rows and January replay |
| 16 | What I would want to see before approving a data change | A transfer case, the visibility test, fan-out measurements and review packet |

## Quality bar

Use the [tracker](tracker.csv) to record actual dates, version, result, public URL and feedback. Keep drafts and published posts distinct. Score each release on reproducibility, explanation and scope. Could a fresh reader run it? Can they explain a failed case? Is every claim identifiable as a documented feature, a local observation or a proposal? Delay claims that fail those checks.

A useful reply is a successful reproduction, a counterexample or a request to apply the method to an unfamiliar dataset. At weeks 4, 8 and 12, use these signals to decide where to spend extra time.
