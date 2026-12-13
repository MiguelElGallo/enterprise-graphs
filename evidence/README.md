# Local verification

The [complete run](run.txt) records expected outputs and the five timed samples for each shape. The environment is macOS on Apple M4 Max, Python 3.12, with versions in [uv.lock](../uv.lock). The runner rejects optimized Python because it uses assertions. SQL files use DuckDB. Lab 15 sets one thread, performs one warmup, then measures five executions per shape. It excludes table creation.

To reproduce from the extracted folder, run `uv run --locked run.py all`. Count 16 PASS lines. Each numbered command should also work on its own. Run `uv sync --locked --group guide` before `ruff check .`, `ruff format --check .` and `ty check .` for the Python source. The optional publishing script uses two additional dependencies as described in the README.

The browser demo has eight possible account selections. Their totals in euros are 0, 250, 400, 600, 650, 850, 1000 and 1250. The v1 preset selects A and B. The v2 preset selects A. No live platform, customer export or external posting is part of the test.
