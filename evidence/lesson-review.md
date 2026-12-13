# Peer review of the three store tutorials

Three independent AI reviewers examined all three lessons in the browser. The starting point was [the first store tutorial](https://github.com/MiguelElGallo/enterprise-graphs/commit/d63f3a8f223b87fde13a10b2da23dea0fe7df887). The review covered the new three-lesson sequence and the move to a shared tutorial page. The findings below describe the first draft and the changes made before publishing.

## 1. Can a beginner follow the story?

The reviewer tried each answer, opened the optional sections and ran the suggested SQL edits at desktop and phone widths. The lessons keep one action before the check. Readers can finish each lesson before opening any code.

| Lesson | What could confuse a reader | Change made |
|---|---|---|
| [1 · Which stores count?](../lessons/01-filters.js) | The screen showed one table, then the explanation introduced two sources. | Matched the Sales and Region columns to the two sources. Named the store list as a dependency after the correction. |
| [2 · Which reports need a check?](../lessons/02-traversal.js) | Saying that sales fell suggested the business sold less. A reference to boxes was hard to match to the rows on screen. | Described the change to the reported total for the same week. Explained how to read each arrow from left to right. |
| [3 · What does “Sales” mean?](../lessons/03-vocabulary.js) | The €400 adjustment and €650 gap could sound like competing explanations. | Explained that €400 compares North before and after the correction. The €650 gap compares North and the company after the correction. |

## 2. Do the data and the calculations support the explanation?

The technical reviewer checked the browser results against native DuckDB, verified the seven reading links and tested variations.

- **Lesson 1.** A second Harbor row in the store list doubles its contribution to €1,200. The SQL reference states that each store appears once in each table.
- **Lesson 2.** Adding a link back to a previous report and a new link to a briefing still produced a finite result. The query keeps distinct pairs and the lesson explains why tracing a path identifies candidates for review.
- **Lesson 3.** Restoring Station to North reproduced €1,000. Moving Harbor to South instead left North with zero stores. The reference now explains why an inner join drops that entry. The companion lab checks both amounts and matches the names to the SKOS glossary.

## 3. Can students use the controls?

The browser reviewer tested Chrome at widths of 320, 375, 568 and 1280 pixels. The review found two keyboard problems. The Lessons menu could cover the focused button, and the action button could end up below the screen after revealing the result.

The menu now closes when focus enters the lesson. Escape returns focus to the menu button. The action and SQL buttons regain visible focus after a run when the user has stayed with the control. Once a learner has answered correctly, trying a different answer keeps the next lesson available.

The [browser tests](../tests/browser.py) cover these cases, both phone orientations, the learner actions and choices, resets, SQL edits, downloads and the About page. The [companion run](run.txt) records the local calculations.

## What remains untested

These reviews cannot establish how well a first-time student understands the material. A useful reader test is to close the page and ask three questions without prompting.

1. Why did the North total change if every sale stayed the same?
2. Why should someone check the slides if they only copy the email?
3. What would you ask before replying to a request for “Sales”?
