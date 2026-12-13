export default {
  module: "Enterprise decisions",
  title: "Supply chains",
  question: "Which shipments contain material from Mill 7?",
  concept:
    "A typed path is a sequence of relationships with a specific meaning. A mill supplies a batch, a batch goes into a kit and a kit ships in a parcel. Each join follows exactly one step. Two kits can share a parcel. They can also share a depot without sharing a shipment.",
  path: ["Batch", "part of", "Kit", "ships in", "Parcel"],
  predict:
    "Kits 1 and 2 use batch A. Kit 3 shares a depot with Kit 1. How many parcels are linked to Mill 7 by material flow?",
  tables: ["supply", "kits", "delivery"],
  setup: `CREATE TEMP TABLE supply AS FROM (VALUES
 ('Mill7','A'),('Mill4','B')) t(mill,batch);
CREATE TEMP TABLE kits AS FROM (VALUES
 ('A','K1'),('A','K2'),('B','K3')) t(batch,kit);
CREATE TEMP TABLE delivery AS FROM (VALUES
 ('K1','P1','West'),('K2','P1','East'),
 ('K3','P2','West')) t(kit,parcel,depot);`,
  query: `SELECT parcel, count(DISTINCT kit) AS kit_count
FROM supply
JOIN kits USING (batch)
JOIN delivery USING (kit)
WHERE mill = 'Mill7'
GROUP BY parcel
ORDER BY parcel;`,
  expected: [["P1", 2]],
  walkthrough:
    "The supply table gives the batch. USING (batch) connects it to each kit. USING (kit) adds the corresponding parcel and depot. The WHERE clause keeps one mill. Group by parcel before counting distinct kits to avoid counting the same kit twice in a parcel.",
  explain:
    "P1 contains two matching kits. Grouping by parcel counts it once. Sharing a depot with K1 gives no evidence that K3 uses material from the same mill. The join keys encode which relationships we accept as evidence.",
  task: "Expand the question to both mills. Remove the WHERE clause while keeping the grouping by parcel.",
  change: ["WHERE mill = 'Mill7'\n", ""],
  answer: [
    ["P1", 2],
    ["P2", 1],
  ],
  why: "P2 enters the result through batch B. Its appearance is supported by a material path from Mill 4. A real trace would also require production dates, lot IDs and reconciled quantities.",
  read: [
    [
      "Siemens · Cross-domain industrial examples",
      "https://www.siemens.com/en-us/solutions/data-analytics-artificial-intelligence/knowledge-graphs/",
    ],
    [
      "Google Research · Industry-scale knowledge graphs",
      "https://research.google/pubs/industry-scale-knowledge-graphs-lessons-and-challenges/",
    ],
  ],
  lab: "labs/13_supply.py",
};
