"""Run one experiment or the complete set from the project directory."""

import argparse
import runpy
from pathlib import Path

import duckdb

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("week", help="1 through 16 or all")
args = parser.parse_args()
if not __debug__:
    parser.error("Use normal Python mode so assertions run.")
weeks = range(1, 17) if args.week == "all" else [int(args.week)]
for week in weeks:
    [lab] = (
        [Path("labs/stores.sql")]
        if week == 1
        else [
            path
            for path in Path("labs").glob(f"{week:02d}_*")
            if path.suffix in (".py", ".sql")
        ]
    )
    print(f"\n{lab.stem}")
    if lab.suffix == ".sql":
        with duckdb.connect() as db:
            rows = db.execute(lab.read_text()).fetchall()
            print([column[0] for column in db.description], *rows, sep="\n")
        expected = {
            12: [
                ("01-15", "01-20", "Finance"),
                ("01-15", "02-01", "Sales"),
                ("02-01", "02-01", "Finance"),
            ],
            1: [("Before", 1250, 1000), ("After", 1250, 600)],
            2: [
                ("North total", "Weekly email", 600),
                ("Weekly email", "Monday slides", 1000),
            ],
        }
        assert rows == expected[week]
    else:
        runpy.run_path(str(lab))
    print("PASS")
