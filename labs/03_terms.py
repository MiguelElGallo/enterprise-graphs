"""Look up a shared label and check the matching DuckDB calculations."""

from pathlib import Path

import duckdb
from rdflib import SKOS, Graph, Literal

glossary = Graph().parse("data/glossary.ttl")
matches = list(glossary.subjects(SKOS.altLabel, Literal("Sales", lang="en")))
definitions = {
    str(glossary.value(concept, SKOS.prefLabel)): glossary.value(
        concept, SKOS.definition
    )
    for concept in matches
}
assert len(matches) == len(definitions) == 2
with duckdb.connect() as db:
    rows = db.execute(Path("labs/definitions.sql").read_text()).fetchall()
assert rows == [
    ("Weekly email", "Sales", "North sales", 600, "Harbor"),
    ("Company summary", "Sales", "Company sales", 1250, "Harbor, Station, Market"),
]
for report, label, meaning, euros, stores in rows:
    assert definitions[meaning]
    print(f"{report} · {label} · €{euros:,} · {stores}")
    print(meaning, "—", definitions[meaning])
