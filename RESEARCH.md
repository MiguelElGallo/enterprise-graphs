# Where an enterprise graph earns its place

**Research brief · 13 December 2026**

## Start with the decision

A team changes the eligibility list behind a board metric. A reviewer needs to know four things. How much does the number move? Which reports rely on it? Who can explain the rule? What evidence might be missing?

The first question has an excellent SQL solution. The next two benefit from explicit, typed relationships across systems. The last question requires a record of how those relationships were obtained. That division of work is the rationale for this series.

A useful stopping rule follows. If one governed SQL view and a short owner list answer all four questions at acceptable cost, keep them. Add a graph representation when repeated questions cross boundaries, require varying path lengths or depend on relationship types. Add formal ontology rules when agreeing on terms still leaves teams drawing incompatible conclusions. Measure the effect of each addition on the same questions.

## Four findings that shape the curriculum

### 1 · Define the questions before drawing the model

[Noy and McGuinness](https://protege.stanford.edu/publications/ontology_development/ontology101-noy-mcguinness.html) propose scoping an ontology with questions it must answer. [The five-company industry study](https://research.google/pubs/industry-scale-knowledge-graphs-lessons-and-challenges/) covers applications ranging from product relationships to question answering. These are different jobs with different failure costs. Neither source supplies a universal enterprise model.

In practice, write a correct answer and a tempting wrong answer for each question. Every new class or relation should help distinguish them. Here is the minimum contract for this series.

| Question | Correct in this example | Tempting error | Test |
|---|---|---|---|
| Did company sales fall? | All stores still total €1,250 | Say €400 in sales vanished | 01 |
| Where might the old North total still appear? | Weekly email and Monday slides | Assume the slides are safe because they only copy the email | 02 |
| What does “Sales” mean this week? | North sales or company sales, depending on the report | Treat the shared name as a single definition | 03 |
| Which assets use the filtered measure? | Board and forecast | Add ops because Finance also owns its metric | 07 |
| Are the two records numbered 42 identical? | There is insufficient evidence to merge | Merge on the local key | 04 |
| Does the metric depend on the filter field? | Yes, by the inverse rule | Infer that every indirect path is a direct dependency | 05 |
| Does every published metric identify a team? | Check the supplied graph against the chosen shape | Assume silence means it has no owner in reality | 06 |
| Was the audit check used in run 42? | Only a declared parent is present in our evidence | Treat the manifest as an execution trace | 09 |
| Do two kits mean two parcels? | One parcel in the sample | Count paths as parcels | 13 |

The distinction is measurable. In week 2, following one arrow from the North total finds the weekly email. Following the next arrow also finds Monday’s slides. That is a constructed counterexample. It does not estimate the percentage of hidden dependencies in a production catalog.

### 2 · Treat metadata as evidence with limits

[Meta’s engineering account](https://engineering.fb.com/2025/01/22/security/how-meta-discovers-data-flows-via-lineage-at-scale/) explains how several collection methods contribute signals. Static analysis can include code that never runs. Runtime collection depends on what executed and what was instrumented. That motivates the comparison of declared and observed edges in week 9.

The most useful discrepancy for a first post is a difference in semantics across tools. [Snowflake’s lineage documentation](https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage) specifically describes the omission of a table used only for filtering or joining when its data does not move to the target. [OpenLineage](https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/) can represent an indirect FILTER influence. One describes capture behavior. The other describes what a format can express. The DuckDB query demonstrates the business consequence independently. It cannot establish what a particular integration recorded.

| Evidence | What it supports | Caveat to put in the post |
|---|---|---|
| [dbt manifest](https://docs.getdbt.com/reference/artifacts/manifest-json) | Immediate project dependencies via parent_map and child_map | Preserve the artifact schema version and project revision. A project dependency alone cannot prove row movement. |
| [OpenLineage column facet](https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/) | A field may supply values or affect selection, grouping and other operations | Inspect both fields and dataset entries. The week 10 mapper handles only two transformation patterns. |
| [Snowflake GET_LINEAGE](https://docs.snowflake.com/en/sql-reference/functions/get_lineage-snowflake-core) | Directed object edges with status, domain and distance | Check edition and privileges. The documented maximum distance is five per call. Several masked objects can display the same placeholder. Use bounded traversal with a visited set and record unresolved frontiers. |
| [Unity Catalog lineage tables](https://docs.databricks.com/aws/en/admin/system-tables/lineage) | Captured reads and writes at table or column level, including path-based data | The tables contain a subset of events. Check retention, region and path coverage for the extract. An absent table identifier may still have a path. |
| [PROV-O](https://www.w3.org/TR/prov-o/) | Relates a version of an entity to the activity that generated or used it and the responsible agent | A modeled assertion needs evidence. Keep the underlying run identifier and source record. |

**Suggested record for a real deployment** — Store a stable source key, predicate, target key, evidence kind, native event ID, valid interval, capture timestamp, extractor version, visibility scope and a reference to the original observation. Keep separate observations if two systems support the same edge. Derive a deduplicated graph for the specific query. The small CSV exercises deliberately omit most of this record.

### 3 · Keep business meaning separate from implementation choices

The [Statoil study](https://www.cs.ox.ac.uk/files/7414/main-iswc15.pdf) shows a useful alternative to copying a warehouse. A business vocabulary connects to relational data through mappings. A query in domain language can be rewritten over source schemas. This is ontology-based data access. Mapping maintenance, source performance and the quality of the reformulated query become central. The study is a historical industrial example. It does not establish present-day cloud costs.

| Layer | What it adds in the running example | One common confusion |
|---|---|---|
| Glossary and taxonomy | Sales can refer to two more specific concepts. [SKOS](https://www.w3.org/TR/skos-reference/) supplies labels and broader terms. | A broader business term does not automatically imply a subclass axiom. |
| Metrics | An aggregation, grain, inclusion rule, currency and applicable version. [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview) and [Databricks metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views/basic-modeling) are product examples. | The expression alone cannot explain who approved the definition. |
| Graph | Directed links from field to metric to dashboard, with a different link to a team. | A chart of connected dots cannot tell a reader which predicates are safe to follow. |
| Ontology | Classes, property meanings and axioms shared by consumers. [RDFS](https://www.w3.org/TR/rdf-schema/) and [OWL](https://www.w3.org/TR/owl2-primer/) provide formal semantics. | A domain or range declaration can infer a type. It does not reject a wrongly typed record by itself. |
| Knowledge graph | Specific identified facts organized using those meanings, ideally with source and time information. See [Hogan et al.](https://arxiv.org/abs/2003.02320) for broader definitions. | A graph can contain both accurate and mistaken assertions. |
| Validation | [SHACL](https://www.w3.org/TR/shacl/) checks a supplied graph against explicit requirements such as owner count. | A conforming graph can omit an entire unrepresented asset. Check inventory coverage separately. |
| Operational product | [Foundry](https://www.palantir.com/docs/foundry/ontology/overview) includes objects, actions and functions. [Fabric’s ontology graph documentation](https://learn.microsoft.com/en-us/fabric/iq/ontology/how-to-use-ontology-graph) covers materialization and limitations. | A shared product term does not guarantee OWL reasoning or portable policies. Verify each feature before a platform post. |

**A precise example** — The asserted fact is eligibility filters eligibleTotal. A subproperty rule lets us infer eligibility influences eligibleTotal. An inverse rule gives eligibleTotal dependsOn eligibility. A SPARQL path continues to the board. The model never declares influences transitive. That last route is found by a query. It is not stored as a direct influence.

**A subtle modeling trap** — The example gives ownedBy a Team range. If a Dashboard is supplied as owner, a reasoner may type it as a Team too. Week 6 deliberately checks the asserted data before materializing those conclusions. Compare a second run with inference enabled. Decide if you also need disjoint classes or an independent owner registry. Document the order of validation and inference.

### 4 · Match the representation to the workload

| Starting point | Good first fit | What to measure before adding infrastructure |
|---|---|---|
| SQL edges and recursive queries | A few bounded dependency queries close to existing data. [DuckDB examples](https://duckdb.org/docs/lts/sql/query_syntax/with) illustrate paths and cycle checks. | Repeated scans, path explosion, recursion limits, readability and platform cost |
| RDF and SPARQL | Interchange across models, named predicates and shared identifiers. [RDF](https://www.w3.org/TR/rdf11-concepts/) and [SPARQL paths](https://www.w3.org/TR/sparql11-query/) define the basics. | Query selectivity, materialization delay, provenance, ontology versioning and validation time |
| Labeled property graph | Relationship properties, path explanations and local neighborhoods. See [Neo4j concepts](https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/) and [ISO GQL](https://www.iso.org/standard/76120.html). | Path semantics, high-degree vertices, update latency, portability and operational burden |
| Virtual graph | Keep source facts in relational storage and map selected concepts. [R2RML](https://www.w3.org/TR/r2rml/) describes relational-to-RDF mappings. | Pushdown, rewritten joins, identity construction, access context and schema drift |
| Materialized graph | Repeated cross-system questions with an acceptable refresh lag | Ingestion lag, deletes, rebuild time, storage, policy synchronization and stale edges |

These choices can coexist. An RDF model can be materialized or virtual. SQL can answer graph questions. A property graph can use a controlled business vocabulary. NetworkX in week 8 illustrates one representation in memory. It does not benchmark Cypher, GQL or a database server.

## A practical design for a large data platform

1. **Keep detailed transactions in the governed data platform.** Compute the metric at its agreed grain there. Publish its definition ID and effective version. Begin with metadata and the few business entities the question requires.
2. **Capture changes with lineage and catalog exports.** Keep raw observations in an access-controlled append log. Give imports stable keys. Replay the same batch twice and verify idempotence. Reconcile periodic snapshots to catch missed deletions.
3. **Resolve identity before joining systems.** Preserve native object ID where available, environment, scope and object version. A rename may preserve identity. Dropping and recreating an object with the same name may change it. Maintain reviewed mappings for uncertain matches.
4. **Build a small, versioned semantic model.** Separate a metric definition, an observation of its value and a business concept. Use [DCAT 3](https://www.w3.org/TR/vocab-dcat-3/) when catalogs need to distinguish a dataset from its distributions. Use [PROV-O](https://www.w3.org/TR/prov-o/) for run evidence. Reuse only the parts that answer a question.
5. **Validate and serve a permitted view.** Check required fields, freshness, known coverage gaps, scope and expected edges. Restrict traversal according to policy, including edge visibility. Keep cache entries separate by permission context and version. Week 14 isolates only node visibility. [Traversal and property permissions](https://neo4j.com/docs/operations-manual/current/authentication-authorization/privileges-reads/) are separate concerns.
6. **Return a decision with limits.** Include the source snapshot time, visible evidence path, unresolved areas, potential impact and accountable reviewer. A missing path is inconclusive unless coverage is independently established.

**Operating scorecard** — For a pilot, label known positive and negative changes with domain owners. Measure missed impacted reports, unnecessary alerts, the percentage of expected assets covered, lag from a recorded change to a queryable edge, query latency at the 95th percentile, compute cost per replay and manual review time. Test renames, repeated events, corrections, deleted edges and permission changes. Budget for steward time as well as infrastructure.

## What the scale experiment establishes

The included [local run](evidence/run.txt) fixes one million edges and a three-hop bound. A chain reaches 3 nodes, a binary tree 14, a star 1,000,000. The starting node and degree distribution can radically change the answer size. The query counts results inside DuckDB, so client transfer of a million records is excluded. It also excludes graph construction and uses a single thread and warm runs.

For a credible platform comparison, hold the answers and authorization scope constant. Include multiple start nodes, cycles, skew, simultaneous reads and updates, warm and cold runs, cost, errors and ingestion freshness. Read [LDBC SNB](https://ldbcouncil.org/benchmarks/snb/) for workload design. The included test is a teaching experiment with no audited benchmark claim.

## What to explore next

- **If readers ask about operational data**, extend the shipment case into a versioned bill of materials. Compare possible and confirmed exposure at a chosen date. Ship three regression cases for substitutions, split shipments and returns. [Siemens describes the cross-system challenge](https://www.siemens.com/en-us/solutions/data-analytics-artificial-intelligence/knowledge-graphs/).
- **If readers ask about platform choices**, implement one authorized change in a disposable development environment. Save a sanitized, timestamped export and compare captured edges to known inputs. Publish permission scope, edition and missing evidence with the test.
- **If readers ask about AI**, separate exact path queries from synthesis over documents. [Microsoft’s GraphRAG study](https://www.microsoft.com/en-us/research/publication/from-local-to-global-a-graph-rag-approach-to-query-focused-summarization/) addresses global questions over a corpus. Compare SQL or SPARQL, text retrieval and graph-assisted retrieval on labeled questions. Score correct answers, evidence support, safe abstention, latency and cost. An LLM adds little to an exact sum with a known formula.

**Evidence boundaries** — Standards define semantics. Industry studies describe specific deployments. Vendor manuals describe supported behavior under stated conditions. Product examples may change, especially previews. Recheck them when the relevant week arrives. Only the bundled local experiments were executed for this plan.
