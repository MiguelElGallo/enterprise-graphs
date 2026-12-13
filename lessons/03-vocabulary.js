export default {
  module: "Graph foundations",
  title: "Business vocabulary",
  question: "What does “sales” mean on this dashboard?",
  concept:
    "A concept is an idea with its own identity. A label is a name people use for it. A taxonomy organizes concepts into broader and narrower groups. SKOS, the Simple Knowledge Organization System, distinguishes preferred labels from alternative labels. We represent those labels as rows and use one question to test the vocabulary.",
  path: ["Sales", "names", "Eligible sales", "under", "Order value"],
  predict:
    "Two teams use the nickname Sales. Will a case-insensitive lookup pick a single definition?",
  tables: ["terms", "aliases"],
  setup: `CREATE TEMP TABLE terms AS FROM (VALUES
 ('E','Eligible order value','Eligible accounts',1000),
 ('G','Gross order value','All accounts',1250))
 t(id,label,scope,eur);
CREATE TEMP TABLE aliases AS FROM (VALUES
 ('E','Sales'),('G','Sales'),('E','Board sales')) t(id,alias);`,
  query: `SELECT id, label, scope, eur
FROM aliases JOIN terms USING (id)
WHERE lower(alias) = 'sales'
ORDER BY id;`,
  expected: [
    ["E", "Eligible order value", "Eligible accounts", 1000],
    ["G", "Gross order value", "All accounts", 1250],
  ],
  walkthrough:
    "Join the aliases to their definitions through the shared id column. The WHERE clause compares words in lowercase so a capital S does not affect the match. The ID, definition and amount remain together in the output. Try selecting just the aliases table to see why a nickname makes a poor key.",
  explain:
    "Both matches are legitimate. The numbers differ by the excluded €250 order. A glossary can expose this ambiguity. A metric definition must still specify how to compute the amount.",
  task: "Look up the alternative label Board sales instead. Remember that lower() converts the stored label to lowercase.",
  change: ["'sales'", "'board sales'"],
  answer: [["E", "Eligible order value", "Eligible accounts", 1000]],
  why: "The longer label selects E. For durable integrations, store the concept ID alongside the displayed name so a label change does not change the calculation.",
  read: [
    ["W3C · SKOS labels and concepts", "https://www.w3.org/TR/skos-reference/"],
    [
      "Stanford · Ontology design and competency questions",
      "https://protege.stanford.edu/publications/ontology_development/ontology101-noy-mcguinness.html",
    ],
  ],
  lab: "labs/03_terms.py",
};
