# Quantities and diagrams

Start with the reader's question and verified facts. A sentence or table can be enough. Choose a view by precision, labels, range, audience and available space. Expose relevant information lost to aggregation or filtering.

| Question | Candidate and constraint |
| --- | --- |
| Change over time | Lines or bars for intervals. Preserve gaps, units and period length |
| Category comparison | Dots or bars on a common scale. Order meaningfully and allow long labels |
| Parts of a whole | Stacked bars or a simple pie with one denominator. Length helps compare close shares |
| Distribution | Histogram, dots or box plot. Explain bins, sample size and outliers |
| Association | Scatterplot. Check overlap, sampling and scales. Avoid causal claims from correlation |
| Concentration | Heatmap or map when place matters. Distinguish area from magnitude |
| Performance against target | Value and real target, optionally a bullet chart |
| Flow or attrition | Sankey width represents amount. Funnel stages need consistent populations |
| Contributions to change | Waterfall with reconciling totals |
| Hierarchy | Tree or table for structure, treemap for approximate shares |

## Preserve meaning

For a derived value, trace one example from source to display. Check the denominator, time window and membership after filtering. Distinguish missing properties of known records from records known to be absent. Indicate the limit of what can be concluded when it affects the decision.

Make the quantity, units and relevant scope recoverable where the comparison happens. Show provenance or time when it affects interpretation. Distinguish zero, missing, pending and failed data. Retain known contributions when part of an aggregate is unavailable and identify the coverage. Separate forecasts from observations and encode uncertainty only when supplied. Bars need a common zero. Explain log, shortened or differing scales where other chart types require them. Avoid distorting lengths with perspective.

Use distinct category cues, ordered magnitude scales and diverging scales around meaningful centers. Keep series colors stable, reinforced by labels, patterns or shape. Label directly when readable or use a nearby legend. Provide access to exact values where precision matters. Test extremes including adjacent values closer than a pixel, long labels, negatives, one series, gaps and narrow widths as applicable.

For interactive views, exercise selection, filters, focus and return. Support keyboard and touch access to detail and alternatives to brushing, zoom gestures and dragging. Live data should preserve focus and allow pausing when reading would be disrupted.

## Explain a system

Define nodes and edges before placement. A system view needs responsibility boundaries, a process needs actors and decisions, a sequence needs senders, timing and returns, a data flow needs transformations and stores, and a state model needs triggers, retries, cancellation and terminal states. Identify proposals, inferences and unknowns.

Trace the intended reading path against the source, preserving relevant parallel paths, cycles and exceptions. Use linked overviews and details with matching IDs when crowded. Group by actual relationships. Check arrow endpoints, direction, collisions, labels and legend at reading size. Reroute edges or move nodes before dropping meaning from a label.

Provide a text account of complex relationships. Inspect the exported view for filters, selections or animation frames that hide facts. A highlighted path shows the model of the system, with runtime behavior requiring separate verification.
