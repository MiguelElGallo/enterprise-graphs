import { orders, totals } from "./order-case.js";
const lookup = `SELECT alias, revision, id, label, scope, eur
FROM aliases
JOIN terms USING (id)
JOIN measurements USING (id)`;
export default {
  module: "Graph foundations",
  title: "Business vocabulary",
  question: "Which “Sales” number belongs on the board?",
  concept:
    "Operations and the board both use the label “Sales”. Operations includes every order. The board counts only eligible accounts. Use the same orders from lesson 1 to separate a change in the business definition from a change in the eligibility list.",
  setup:
    orders +
    `
CREATE TEMP TABLE terms AS FROM (VALUES
 ('E','Eligible order value','Eligible accounts'),
 ('G','Gross order value','All accounts'))
 t(id,label,scope);
CREATE TEMP TABLE aliases AS FROM (VALUES
 ('E','Sales'), ('G','Sales'), ('E','Board sales'),
 ('G','Operations sales')) t(id,alias);
CREATE TEMP VIEW totals AS ${totals};
CREATE TEMP VIEW measurements AS
SELECT 'E' AS id, revision, eligible_eur AS eur FROM totals
UNION ALL
SELECT 'G', revision, all_eur FROM totals;`,
  tables: ["terms", "aliases", "measurements"],
  explore: {
    kind: "terms",
    title: "Resolve a business term",
    instruction:
      "A label is a name. A concept ID identifies the meaning behind it. Choose a label, then switch rule versions. Which IDs and amounts change?",
    sql: lookup + " ORDER BY revision, alias, id;",
    notes: [
      [
        "A name is a clue",
        "A concept has an identity and a definition. A label is a phrase people use to refer to it. In this example E and G are stable concept IDs. Both share the alternative label Sales. A lookup can give multiple valid answers.",
      ],
      [
        "From glossary to taxonomy",
        "A glossary records meanings. A taxonomy organizes concepts. Here both concepts sit under the broader term Order value. SKOS, the Simple Knowledge Organization System, calls the preferred name prefLabel, a synonym altLabel and a parent link broader. Those links organize meaning. SQL calculates the amounts.",
      ],
      [
        "A first step toward an ontology",
        "An ontology can also specify types, relationships and rules. Start with a competency question, a question the model should answer. For example, “Which eligibility rule was used for this board figure?” Answering it requires a link from the measured value to a rule revision, beyond the label alone.",
      ],
    ],
    check: {
      question:
        "The board used v2. Which handoff lets another analyst reproduce the number?",
      options: [
        [
          "E · v2 · €600",
          "E specifies eligible order value and v2 selects the rule that includes only A. In production, also keep the order snapshot, formula and reporting period.",
        ],
        [
          "Sales · €600",
          "The number is right, but the label leaves two definitions open and says nothing about the revision.",
        ],
        [
          "G · v2 · €1,250",
          "This is reproducible for Operations. G includes every account, even though the board uses E.",
        ],
      ],
      correct: 0,
    },
    bridge:
      "The board can now report “Eligible order value, v2, €600”. The €400 drop comes from B, and the affected reports are Board and Forecast. In lesson 4, test whether the same customer number identifies the same company across systems.",
  },
  predict:
    "Look up Sales under v1. How many definitions will match, and which one will change under v2?",
  query:
    lookup.replace("alias, revision, ", "revision, ") +
    `
WHERE lower(alias) = 'sales'
  AND revision = 'v1'
ORDER BY id;`,
  expected: [
    ["v1", "E", "Eligible order value", "Eligible accounts", 1000],
    ["v1", "G", "Gross order value", "All accounts", 1250],
  ],
  walkthrough:
    "Join aliases to terms by concept ID, then join each term to its measured values. The measurements view computes both sums from the lesson 1 order rows. The label filter finds the candidate concepts and the revision filter selects the rule version. Open the setup SQL to trace those views back to the original rows.",
  explain:
    "The v1 difference of €250 comes from C. That is a comparison between two definitions at the same time. The €400 drop in lesson 1 compares E across two revisions. These comparisons answer different questions.",
  task: "Give Finance the board figure for v2. Change the lowercase search term to board sales and the revision to v2. Return the revision, concept ID, preferred label, scope and calculated amount.",
  change: [
    "'sales'\n  AND revision = 'v1'",
    "'board sales'\n  AND revision = 'v2'",
  ],
  answer: [["v2", "E", "Eligible order value", "Eligible accounts", 600]],
  why: "E under v2 returns €600. For recurring reports, bind the calculation to the approved concept ID and keep the rule revision with the result. A synonym can be changed by an editor.",
  read: [
    [
      "W3C · Compare preferred and alternative SKOS labels",
      "https://www.w3.org/TR/skos-reference/#labels",
    ],
    [
      "W3C · Look up broader and narrower relationships",
      "https://www.w3.org/TR/skos-reference/#semantic-relations",
    ],
    [
      "Stanford · Use competency questions to define scope",
      "https://protege.stanford.edu/publications/ontology_development/ontology101-noy-mcguinness.html",
    ],
  ],
  lab: "labs/03_terms.py",
};
