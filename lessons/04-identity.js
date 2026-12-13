export default {
  module: "Graph foundations",
  title: "RDF and identity",
  question: "Is customer 42 the same in both systems?",
  concept:
    "RDF expresses a fact as a triple. The subject identifies a thing, the predicate names a relationship and the object supplies a value or another identifier. A globally scoped identifier, called an IRI, can include the source system. The query constructs label triples with local keys so you can see a collision.",
  path: ["CRM / 42", "has label", "North", "also labels", "Billing / 42"],
  predict:
    "Two records share a number and a name. DISTINCT removes duplicate rows. How many triples will survive?",
  tables: ["accounts"],
  setup: `CREATE TEMP TABLE accounts AS FROM (VALUES
 ('crm','42','North'), ('billing','42','North'),
 ('crm','81','West')) t(system_id,local_id,label);`,
  query: `SELECT DISTINCT
  'https://example.org/' || local_id AS subject,
  'rdfs:label' AS predicate, label AS object
FROM accounts
ORDER BY subject;`,
  expected: [
    ["https://example.org/42", "rdfs:label", "North"],
    ["https://example.org/81", "rdfs:label", "West"],
  ],
  walkthrough:
    "Read || as glue between pieces of text. Concatenating the prefix and a key produces a subject. The next column names the predicate. The last column is the object, a literal text value. DISTINCT compares the complete triple, so changing only the subject can change the number of rows.",
  explain:
    "One triple disappeared. The two sources reused a local key, so the query gave both rows the same subject. Here rdfs:label is shorthand for the RDF Schema label property. This table illustrates triples. The companion lab serializes real RDF.",
  task: "Insert system_id and a slash before local_id. Use the || concatenation operator. The two records numbered 42 should have different subjects.",
  change: ["|| local_id", "|| system_id || '/' || local_id"],
  answer: ["billing/42", "crm/42", "crm/81"].map((x) => [
    "https://example.org/" + x,
    "rdfs:label",
    x.endsWith("81") ? "West" : "North",
  ]),
  why: "The three source identities now survive. Whether two records refer to one company is a separate entity-resolution decision that needs supporting evidence.",
  read: [
    [
      "W3C · RDF Primer, triples and IRIs",
      "https://www.w3.org/TR/rdf11-primer/",
    ],
    [
      "W3C · RDF concepts and abstract syntax",
      "https://www.w3.org/TR/rdf11-concepts/",
    ],
  ],
  lab: "labs/04_identity.py",
};
