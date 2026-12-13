export default {
  module: "Graph foundations",
  title: "Which reports need a check?",
  tutorial: "routes",
  intro:
    "You corrected Station’s region from North to South. North’s total for the week dropped from €1,000 to €600.",
  problem:
    "Which reports might still show €1,000? Follow each arrow from a number to the report that uses it.",
  heading: "Where each number goes",
  action: "Check the email and slides",
  undo: "Hide the saved amounts",
  preview: "SELECT source, report FROM links;",
  idea: "Why check two reports if only one was wrong?",
  why: [
    "Someone copied €1,000 from the weekly email into Monday’s slides. Later, the author corrected the email to €600. The slides still contain the earlier copy.",
    "Follow the arrows from North through the email to the slides. That sequence is a directed path. It tells you where the old number could have gone. Opening each copy tells you whether it still needs fixing.",
    "The company summary uses a different number. It counts every store, so the change to Station’s region cannot change that total.",
  ],
  check: {
    situation:
      "Next week, Station records a €50 sale twice. Station is in South. You remove the extra €50. Which total changes, and where does that number go?",
    question: "Which reports need a check this time?",
    options: [
      [
        "The weekly email and Monday’s slides",
        "Those two copies use North’s total. Station is in South, so its sales never entered that total. Which report includes every store?",
      ],
      [
        "The company summary only",
        "Exactly. Company sales fall by €50 because they include Station. North sales stay the same because Station is in South. Only the company summary uses the figure that changed.",
      ],
      [
        "The email, the slides and the company summary",
        "The company summary includes Station, so check it. Would removing a sale in South change the North total used by the email and slides?",
      ],
    ],
    correct: 1,
  },
  explainTitle: "What do the arrows mean?",
  explain: [
    "Each box represents a total or a report. In a graph, that’s a node. Each arrow describes a relationship between two nodes. Here it means “supplies this number to”.",
    "North supplies the email directly. The slides use North indirectly, through the email. Each arrow is one step, or hop. The email is one hop from North and the slides are two.",
    "The company summary has its own source. There’s no path from the North total to that summary. If you also put North’s figure in the summary, you’d add an arrow and include it in your check.",
    "In a real dashboard, trace the specific figure. An email can contain both totals. If the slides copy only the company figure, a correction to North alone cannot affect that copy.",
  ],
  howTitle: "How do I decide what to check at work?",
  steps: [
    "Identify the figure that changed. Write down its old value, new value and reporting period.",
    "Find every report that uses that figure. Ask who copies it into an email, spreadsheet or slide deck.",
    "Follow those copies until you find no new destinations. Record each destination once.",
    "Open each destination and compare the figure for the same period. Correct only the copies that are out of date.",
  ],
  caution:
    "A missing arrow can also mean nobody recorded the connection. Ask the report owner about manual copies before you rule out a report.",
  sqlTitle: "How does SQL find the copies?",
  sqlHelp:
    "Each row in links is an arrow. The first SELECT finds the weekly email. The JOIN then looks for reports that use the email. UNION drops repeated links, so the search stops when no new links appear. The final SELECT shows the amounts saved in those reports.",
  trySql:
    "Run the query and compare the saved amounts with €600. Then replace 'North total' with 'All stores'. Which report do you find, and does it show €1,250?",
  bridge:
    "The weekly email shows €600 and the company summary shows €1,250. Both use the label “Sales”. How would you tell a colleague which number to use?",
  read: [
    [
      "DuckDB · Follow paths with recursive queries",
      "https://duckdb.org/docs/stable/sql/query_syntax/with",
    ],
    [
      "NetworkX · Paths in directed graphs",
      "https://networkx.org/documentation/stable/reference/algorithms/shortest_paths.html",
    ],
  ],
  lab: "labs/02_walk.sql",
};
