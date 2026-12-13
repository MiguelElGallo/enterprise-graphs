"""Shared readers for the synthetic examples. Nothing here contacts a warehouse."""

import csv
from pathlib import Path

import networkx as nx
from rdflib import Graph, Namespace

EX = Namespace("https://example.org/demo/")
FLOW = {"filters", "providesValue", "feeds"}


def records(name="edges"):
    with Path(f"data/{name}.csv").open() as f:
        return list(csv.DictReader(f))


def facts():
    graph = Graph()
    for name in ("model", "glossary"):
        graph.parse(f"data/{name}.ttl", format="turtle")
    for row in records():
        graph.add((EX[row["src"]], EX[row["kind"]], EX[row["dst"]]))
    return graph


def projection(kinds=FLOW, name="edges"):
    graph = nx.MultiDiGraph()
    for row in records(name):
        if row["kind"] in kinds:
            graph.add_edge(row["src"], row["dst"], kind=row["kind"], evidence="fixture")
    return graph


def impact(graph):
    return [
        (str(d).split("/")[-1], str(t).split("/")[-1])
        for d, t in graph.query(Path("labs/07_impact.rq").read_text())
    ]
