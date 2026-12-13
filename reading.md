# Reading the graph behind a report

## Which inputs can change a number?

Sales records provide the amounts. The store list controls which records enter the sum. A useful map shows both roles. See how [OpenLineage describes direct and indirect inputs](https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/), including the use of a field in a filter.

## Where can that number travel?

The weekly email takes a number from the North report. Monday’s slides take it from the email. Each arrow describes a single step. Follow both to find the slides. The company summary gets its number from the total for all stores. A change to North alone cannot reach that summary. A path tells you where to check. You still need to open a report to see which version of the number it contains. See the [NetworkX guide to paths](https://networkx.org/documentation/stable/reference/algorithms/shortest_paths.html).

## What identifies the meaning?

The word “Sales” can describe more than one measure. In the [store glossary](data/glossary.ttl), the two concepts have distinct identifiers. Both use “Sales” as an alternative name. The [SKOS primer](https://www.w3.org/TR/skos-primer/#seclabel) explains how to give a concept several names while keeping its identity.
