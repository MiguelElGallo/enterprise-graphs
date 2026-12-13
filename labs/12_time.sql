-- Half-open valid-time intervals. A later correction changes our knowledge of January.
WITH revisions(team, valid_from, valid_until, recorded_at, superseded_at) AS (
    VALUES ('Finance', DATE '2026-01-01', DATE '2027-01-01', DATE '2026-01-01', DATE '2026-02-01'),
           ('Sales', DATE '2026-01-01', DATE '2026-02-01', DATE '2026-02-01', DATE '9999-12-31'),
           ('Finance', DATE '2026-02-01', DATE '2027-01-01', DATE '2026-02-01', DATE '9999-12-31')
), questions(valid_on, known_on) AS (
    VALUES (DATE '2026-01-15',DATE '2026-01-20'), (DATE '2026-01-15',DATE '2026-02-01'),
           (DATE '2026-02-01',DATE '2026-02-01')
)
SELECT strftime(valid_on, '%m-%d') AS valid_day, strftime(known_on,'%m-%d') AS known_day, team
FROM questions JOIN revisions
ON valid_from <= valid_on AND valid_on < valid_until
AND recorded_at <= known_on AND known_on < superseded_at
ORDER BY valid_on, known_on;
