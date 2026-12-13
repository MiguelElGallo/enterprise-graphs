export default {
  module: "Graph foundations",
  title: "Which reports need a check?",
  tutorial: "routes",
  intro:
    "You corrected Station’s region. The North report now shows €600 instead of €1,000 for the same week. The sales records stayed the same.",
  problem:
    "You have three reports to review before Monday’s meeting. Which ones could still show the old North total?",
  heading: "This week’s reports",
  action: "Trace the North total",
  undo: "Hide the connections",
  preview: "SELECT source, report FROM links ORDER BY source, report;",
  idea: "How did the number reach the slides?",
  why: [
    "The weekly email takes its number from the North total. The person making Monday’s slides copies the number from the email.",
    "A sequence of arrows like this is a directed path. Follow the arrows from a number to find where people use it.",
  ],
  check: {
    situation:
      "A colleague copies Monday’s slides into a briefing for the director. Nobody has checked the briefing yet.",
    question: "Should you check the briefing too?",
    options: [
      [
        "Yes, it uses the slides",
        "Exactly. The number can travel one step further, from the slides to the briefing. Check the briefing for the old €1,000.",
      ],
      [
        "No, it never reads the North total directly",
        "The slides could still contain €1,000. If someone copied them, where else could that old number appear?",
      ],
    ],
    correct: 0,
  },
  explainTitle: "How do I read these arrows?",
  explain: [
    "Read each row from left to right. The item on the left supplies a number to the report on the right. Following one arrow is one step, often called a hop.",
    "From the North total, the weekly email is one hop away. Monday’s slides are two hops away. To find the source of the figure on the slides, follow those same connections backwards.",
    "The company summary starts from all stores. Correcting Station’s region leaves that total at €1,250.",
  ],
  howTitle: "How can I check reports at work?",
  steps: [
    "Write down the old number, the corrected number and the period they cover.",
    "Find the reports that use the number. Ask who copies them into emails, slides or spreadsheets.",
    "Follow each new connection. Keep a list so you only check each report once.",
    "Open each report and verify its value and date before you send a correction.",
  ],
  caution:
    "A connection tells you where to look. A report might already show the corrected number. An undocumented copy could also be missing from the map.",
  sqlTitle: "How can SQL follow a path?",
  sqlHelp:
    "The links table stores one arrow per row. The first SELECT finds the weekly email. The JOIN finds reports that use that email. DuckDB repeats this step until it finds no new links. UNION discards repeated pairs.",
  trySql:
    "Run the query. Replace North total with All stores and run again. Which report remains?",
  bridge:
    "The weekly email and company summary both call their number “Sales”. Next, you’ll find out why the amounts differ.",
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
