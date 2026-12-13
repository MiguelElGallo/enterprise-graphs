"""One fixed three-hop question. Compare the same number of edges in two shapes."""

import os
from statistics import median
from time import perf_counter

import duckdb

size = int(os.getenv("EDGES", "1000000"))
if size < 12:
    raise ValueError("Provide at least 12 edges.")
query = """WITH RECURSIVE walk(id,depth) AS (
  SELECT 0::BIGINT, 0
  UNION ALL
  SELECT e.dst,w.depth+1 FROM walk w JOIN edges e ON e.src=w.id WHERE w.depth<3
) SELECT count(*) FROM walk WHERE depth>0"""
with duckdb.connect() as db:
    db.execute("SET threads=1")
    print("DuckDB", duckdb.__version__, "edges", size, "threads 1")
    for shape, parent, total in [
        ("chain", "i-1", 3),
        ("binary", "(i-1)//2", min(14, size)),
        ("star", "0", size),
    ]:
        db.execute(
            f"CREATE OR REPLACE TEMP TABLE edges AS SELECT {parent} AS src, i AS dst FROM range(1,?) AS t(i)",
            [size + 1],
        )
        samples = []
        for _ in range(6):
            start = perf_counter()
            result = db.execute(query).fetchall()
            samples.append(round(1000 * (perf_counter() - start), 3))
            assert result == [(total,)]
        print(shape, "reached", total, "ms", samples[1:], "median", median(samples[1:]))
