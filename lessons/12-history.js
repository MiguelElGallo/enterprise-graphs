export default {
  module: "Platform evidence",
  title: "Time and corrections",
  question: "Who owned the metric on January 15?",
  concept:
    "Bitemporal data tracks two timelines. Valid time says when a relationship applied in the business. Record time says when the system believed that version. A correction can change our current understanding of the past while preserving the original answer for an audit.",
  path: ["January", "owned by", "Team", "as of", "Record date"],
  predict:
    "The system originally listed Finance. A February correction assigned January to Sales. Which owner would a January 20 review have seen?",
  tables: ["history"],
  setup: `CREATE TEMP TABLE history AS FROM (VALUES
 ('Finance','01-01','12-31','01-01','02-01'),
 ('Sales',  '01-01','02-01','02-01','12-31'),
 ('Finance','02-01','12-31','02-01','12-31'))
 t(team,valid_from,valid_to,known_from,known_to);`,
  query: `WITH audit AS (
  SELECT '01-15' AS valid_on,
         '01-20' AS known_on
)
SELECT valid_on, known_on, team
FROM history CROSS JOIN audit
WHERE valid_from <= valid_on
  AND valid_on < valid_to
  AND known_from <= known_on
  AND known_on < known_to;`,
  expected: [["01-15", "01-20", "Finance"]],
  walkthrough:
    "The audit block makes a single row containing two dates. CROSS JOIN puts a copy beside each history row. Test the first date against the validity interval, then the second against the recording interval. Only rows that pass both pairs of comparisons survive.",
  explain:
    "The first interval selects the period being investigated. The second selects what was on record. Ends are exclusive, so a change at the boundary belongs to only one interval. Dates here use fixed-width MM-DD within a single year. The companion uses full DATE values.",
  task: "Keep January 15 as the valid date. Change only the knowledge date to February 1, the day the correction was entered.",
  change: ["'01-20'", "'02-01'"],
  answer: [["01-15", "02-01", "Sales"]],
  why: "The valid date stayed fixed. Only our knowledge changed. If you also move the valid date to February 1, the new interval returns Finance again.",
  read: [
    [
      "Martin Fowler · Bitemporal history",
      "https://martinfowler.com/articles/bitemporal-history.html",
    ],
    ["W3C · Time intervals", "https://www.w3.org/TR/owl-time/"],
  ],
  lab: "labs/12_time.sql",
};
