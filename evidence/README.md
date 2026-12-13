# Local verification

The [complete run](run.txt) records expected outputs and the five timed samples for each shape. The environment is macOS on Apple M4 Max, Python 3.12, with versions in [uv.lock](../uv.lock). The runner rejects optimized Python because it uses assertions. SQL files use DuckDB. Lab 15 sets one thread, performs one warmup, then measures five executions per shape. It excludes table creation.

To reproduce from the extracted folder, run `uv run --locked run.py all`. Count 16 PASS lines. Each numbered command should also work on its own. Run `uv sync --locked --group guide` before `ruff check .`, `ruff format --check .` and `ty check .` for the Python source. The optional publishing script uses two additional dependencies as described in the README.

The separate orders calculator has eight possible account selections. Their totals in euros are 0, 250, 400, 600, 650, 850, 1000 and 1250. The v1 preset selects A and B. The v2 preset selects A. No live platform, customer export or external posting is part of the test.

## Browser checks

Run `npm test` with Chrome and uv installed. [The browser suite](../tests/browser.py) runs all three store tutorials at desktop and phone widths. It checks every answer, undo, the optional SQL edits, downloads and the About page. It also covers keyboard navigation at 320 × 568 and 568 × 320 and checks the published lesson links and completion count. Run `uv run --locked --group guide python tests/drafts.py` for a temporary build with all source lessons, including the SQL workspace tests. It verifies the original calculator against DuckDB-Wasm, checks that the course makes no requests to external hosts during use and exercises stopping, recovery, CSV export and progress. The browser and companion engines are separately pinned. The browser header reports the actual engine version.

See the [three-lesson peer review](lesson-review.md) and the classroom screenshots for [Lesson 1](classroom.png), [Lesson 2](routes.png) and [Lesson 3](terms.png).
