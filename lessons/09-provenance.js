export default {
  module: "Platform evidence",
  title: "Provenance",
  question: "Did the job actually use every declared input?",
  concept:
    "Provenance describes how a particular result came to exist. A dbt manifest names dependencies in a project. A run record describes an execution. In the PROV model an activity uses input entities and generates an output entity. Comparing sources at the same identity and time scope helps us spot gaps in the evidence.",
  path: ["Run 42", "used", "Orders", "input to", "Total"],
  predict:
    "The manifest lists three parents. Which one lacks a matching observation in run 42?",
  tables: ["declared", "observed"],
  setup: `CREATE TEMP TABLE declared AS FROM (VALUES
 ('orders'), ('eligibility'), ('audit')) t(parent);
CREATE TEMP TABLE observed AS FROM (VALUES
 (42,'orders'), (42,'eligibility'),
 (43,'orders'), (43,'audit')) t(run_id,parent);`,
  query: `SELECT d.parent,
       CASE WHEN o.parent IS NULL
            THEN 'declared only'
            ELSE 'both' END AS evidence
FROM declared d
LEFT JOIN observed o
  ON d.parent = o.parent AND o.run_id = 42
ORDER BY d.parent;`,
  expected: [
    ["audit", "declared only"],
    ["eligibility", "both"],
    ["orders", "both"],
  ],
  walkthrough:
    "Imagine reading one declared parent at a time. Look for its name among events in the selected run. The left join supplies a missing value when no event matches. CASE turns that missing value into a human-readable evidence label. This comparison starts from declared inputs, so it cannot discover extra observed inputs.",
  explain:
    "Audit is declared but has no matching event in this run. It could be conditional or the capture could be incomplete. Putting the run filter in ON keeps unmatched parents visible. A WHERE filter on o.run_id would discard them.",
  task: "Replay the comparison for run 43. Keep all three declared parents in the answer.",
  change: ["= 42", "= 43"],
  answer: [
    ["audit", "both"],
    ["eligibility", "declared only"],
    ["orders", "both"],
  ],
  why: "Now eligibility lacks an observation. Combining both runs into a single list would hide both gaps. Store the run ID with every evidence record.",
  read: [
    [
      "dbt · Manifest and parent maps",
      "https://docs.getdbt.com/reference/artifacts/manifest-json",
    ],
    ["W3C · PROV-O entities and activities", "https://www.w3.org/TR/prov-o/"],
    [
      "Meta · Collecting lineage signals",
      "https://engineering.fb.com/2025/01/22/security/how-meta-discovers-data-flows-via-lineage-at-scale/",
    ],
  ],
  lab: "labs/09_evidence.py",
};
