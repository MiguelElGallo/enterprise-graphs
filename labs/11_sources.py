from common import records

# Only simple unquoted three-part table names in these two exports.
edges = set()
gaps = []
for row in records("snowflake_excerpt"):
    if any(row[k + "_STATUS"] != "ACTIVE" for k in ("SOURCE", "TARGET")):
        gaps.append("masked")
        continue
    a, b = [
        tuple(row[k + "_OBJECT_" + p] for p in ("DATABASE", "SCHEMA", "NAME"))
        for k in ("SOURCE", "TARGET")
    ]
    edges.add((("snow", "account1", *a), ("snow", "account1", *b)))
for row in records("databricks_excerpt"):
    if not row["source_table_full_name"] or not row["target_table_full_name"]:
        gaps.append("unmapped path or missing table")
        continue
    a, b = [tuple(row[k + "_table_full_name"].split(".")) for k in ("source", "target")]
    edges.add((("uc", "metastore1", *a), ("uc", "metastore1", *b)))
for edge in sorted(edges):
    print(edge)
print("Review separately", gaps)
assert len(edges) == len(gaps) == 2
assert len({tuple(x.lower() for x in a[2:]) for a, b in edges}) == 1
