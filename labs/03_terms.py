from rdflib import SKOS, Graph, Literal

glossary = Graph().parse("data/glossary.ttl")
matches = sorted(glossary.subjects(SKOS.altLabel, Literal("Sales", lang="en")), key=str)
for concept in matches:
    print(
        glossary.value(concept, SKOS.prefLabel),
        "—",
        glossary.value(concept, SKOS.definition),
    )
assert len(matches) == 2
print("Ambiguous label. Ask which accounts qualify.")
