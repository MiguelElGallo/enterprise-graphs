export default {
  module: "Enterprise decisions",
  title: "Change review",
  question: "Who should review the €400 change?",
  concept:
    "An impact report combines measured changes with dependency evidence and accountability. Here the two totals come from lesson 1. We join a prepared list of downstream dashboards to the team responsible for the metric. A human reviewer still needs to confirm the evidence is current and complete.",
  path: ["Metric", "affects", "Reports", "need", "Review"],
  predict:
    "Two reports depend on the same metric. How can we preserve the €400 difference without doubling it in the join?",
  tables: ["comparison", "impact", "owners"],
  setup: `CREATE TEMP TABLE comparison AS FROM (VALUES
 ('eligible',1000,600)) t(metric,old_eur,new_eur);
CREATE TEMP TABLE impact AS FROM (VALUES
 ('eligible','board'),('eligible','forecast')) t(metric,report);
CREATE TEMP TABLE owners AS FROM (VALUES
 ('eligible','Finance',true)) t(metric,team,verified);`,
  query: `SELECT c.metric, new_eur - old_eur AS delta,
       count(DISTINCT report) AS reports,
       CASE WHEN count(DISTINCT team) = 1
             AND count(report) > 0
            THEN min(team) ELSE 'HOLD' END AS reviewer
FROM comparison c
LEFT JOIN impact i ON c.metric = i.metric
LEFT JOIN owners o ON c.metric = o.metric
                   AND o.verified = true
GROUP BY c.metric, old_eur, new_eur;`,
  expected: [["eligible", -400, 2, "Finance"]],
  walkthrough:
    "Start from one comparison record. The first left join attaches its known reports. The next attaches eligible owners. DISTINCT counts separate reports and teams even if the joins multiply rows. CASE returns the only team if the evidence passes both checks. Otherwise it returns HOLD.",
  explain:
    "Grouping by the original amounts preserves one difference per metric. Summing the repeated difference over two report rows would overstate the change. The join finds one verified team and two reports. This supports a review request.",
  task: "Simulate a missing ownership match. Change the join condition to require verified = false. Preserve the affected metric and its report count.",
  change: ["o.verified = true", "o.verified = false"],
  answer: [["eligible", -400, 2, "HOLD"]],
  why: "The left join preserves the change even when no owner matches. HOLD signals insufficient evidence. One missing downstream report could still leave a plausible partial answer. Check coverage independently before making a decision.",
  read: [
    [
      "Meta · Lineage at scale",
      "https://engineering.fb.com/2025/01/22/security/how-meta-discovers-data-flows-via-lineage-at-scale/",
    ],
    [
      "Oxford · Industrial ontology mappings (PDF)",
      "https://www.cs.ox.ac.uk/files/7414/main-iswc15.pdf",
    ],
    ["W3C · Provenance model", "https://www.w3.org/TR/prov-dm/"],
  ],
  lab: "labs/16_decision.py",
};
