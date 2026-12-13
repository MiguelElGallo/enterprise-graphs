export default {
  module: "Graph foundations",
  title: "What does “Sales” mean?",
  tutorial: "terms",
  intro:
    "A colleague asks for this week’s sales. The weekly email says €600. The company summary says €1,250.",
  problem:
    "You’re looking at the same week, after you corrected Station’s region. Can both numbers be right?",
  heading: "Two reports for the same week",
  action: "Show which stores count",
  undo: "Hide the definitions",
  idea: "How can both numbers be right?",
  why: [
    "The email counts only Harbor, the one store in North. The company summary also counts Station (€400) and Market (€250). Those two stores explain the €650 difference.",
    "“Sales” is the label. The definition tells you what to count. Two reports can use the same label for different things.",
  ],
  check: {
    situation:
      "A colleague sends a message asking for “Sales” to put in a presentation. You know the week, but you don’t know which stores the presentation covers.",
    question: "What would you send back?",
    options: [
      [
        "€600, from the weekly email",
        "That covers North. What if the presentation covers all three stores? Ask which stores to include.",
      ],
      [
        "€1,250, from the company summary",
        "That covers all three stores. The presentation might only cover North. Find out which stores to include.",
      ],
      [
        "Do you mean North or all stores?",
        "Exactly. Now you can give the figure a clear name. North sales were €600. Company sales were €1,250.",
      ],
    ],
    correct: 2,
  },
  explainTitle: "How does a glossary prevent this mix-up?",
  explain: [
    "The €400 change in Lesson 1 compared North before and after the correction. The €650 gap here compares North with the whole company for the same week.",
    "A business glossary records what a team means by each term. Give each meaning a clear name and a definition. Keep familiar names like “Sales” so people can still find both entries.",
    "A graph can connect each report to the definition it uses. If someone renames the email, that connection still tells you which stores count.",
    "SKOS is a standard for describing concepts and their names. The example glossary uses “North sales” and “Company sales” as preferred names. Both have “Sales” as an alternative name.",
  ],
  howTitle: "How can I write a useful definition?",
  steps: [
    "Pick a number that appears in two reports. Ask each owner what they count.",
    "Write down the unit, time period and rule for including a store.",
    "Give different meanings distinct names. Link each report to the definition its owner confirmed.",
    "Test the wording with a specific case. Should Station’s €400 count this week?",
  ],
  caution:
    "For example, North sales means the sum in euros for the week from stores marked North. Station belongs to South. Its €400 counts toward company sales and stays out of North sales.",
  sqlTitle: "How can SQL look up both meanings?",
  sqlHelp:
    "The glossary pairs each report with a name and a rule. The JOIN includes a store when the rule says All or the region matches. The WHERE line looks for a label or a specific name. The query adds up sales for each report. This example only returns definitions with at least one matching store.",
  trySql:
    "Run the query for Sales. Replace 'Sales' with 'Company sales' and run it again. How many definitions match now?",
  bridge:
    "Try this with one of your reports. Pick a number, trace where it appears and write a definition that tells a colleague exactly what counts.",
  read: [
    [
      "DuckDB · Group rows before adding up amounts",
      "https://duckdb.org/docs/stable/sql/query_syntax/groupby",
    ],
    [
      "W3C · Preferred and alternative names in SKOS",
      "https://www.w3.org/TR/skos-primer/#seclabel",
    ],
    [
      "Open the example glossary (Turtle)",
      "https://github.com/MiguelElGallo/enterprise-graphs/blob/main/data/glossary.ttl",
    ],
  ],
  lab: "labs/definitions.sql",
};
