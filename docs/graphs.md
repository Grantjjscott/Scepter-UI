# Atlas graph usage

Use [`createGraph()`](./graph.mjs) for graphs in the Studio, calculator views, and progress screens. It returns an element ready to append. The caller supplies the measurements, units, and labels.

## Choose a graph

| Type | Use it for | Workbench preview |
| --- | --- | --- |
| `line` | A measurement over time, such as weight across check-ins | [Progress line](http://127.0.0.1:8820/toolbox.html?component=graph-line) |
| `grouped` | Side-by-side values in the same unit, such as two physiques’ circumferences | [Grouped bars](http://127.0.0.1:8820/toolbox.html?component=graph-comparison) |
| `stacked` | Additive parts of a total, such as estimated fat mass and fat-free mass | [Stacked bars](http://127.0.0.1:8820/toolbox.html?component=graph-composition) |

The [Progress page](http://127.0.0.1:8820/toolbox.htmltemplates.html?view=progress) shows the line graph in a page layout. Its period control passes a new set of check-ins to the same component. The [graph examples module](../../preview/graph-examples.mjs) contains the sample data and configurations used in the workbench.

## Add a graph to a page

Load the Scepter stylesheet and the shared Atlas theme, then `table.css` for the data disclosure and `graph.css` for the graph. Place the mount point inside the `sw-theme` container. This example uses the same file paths as the local preview server.

```html
<link rel="stylesheet" href="/scepter-ui/scepter.css">
<link rel="stylesheet" href="/scepter-ui/theme.css">
<link rel="stylesheet" href="/scepter-ui/table.css">
<link rel="stylesheet" href="/scepter-ui/graph.css">

<div class="sw-theme">
  <div id="progress-chart"></div>
</div>

<script type="module">
  import { createGraph } from '/scepter-ui/graph.mjs';

  const chart = createGraph({
    id: 'example-weight',
    title: 'Weight trend',
    type: 'line',
    unit: 'kg',
    labelHeading: 'Check-in',
    labels: ['Dec 1, 2026', 'Dec 8, 2026', 'Dec 15, 2026'],
    shortLabels: ['Dec 1', 'Dec 8', 'Dec 15'],
    series: [{ label: 'Weight', values: [80.1, 79.4, 79.1] }]
  });

  document.querySelector('#progress-chart').append(chart);
</script>
```

## Data and display options

- Give each instance a unique `id` so its heading and selected-value readout are associated with the right graph.
- Keep `labels`, optional `shortLabels`, and every series’ `values` in the same order and at the same length. Values are numbers. Use `null` for a missing measurement so it appears as a gap or an em dash. Put timeline dates in oldest-to-newest order.
- Use one `unit` across a graph. For grouped bars, label each series by the body or group it represents. For stacked bars, supply the individual contributions in each series. The component adds them to determine the height of each stack.
- Use `labelHeading` to name the first column in **View graph data**, such as **Check-in** or **Measurement**. Keep the data disclosure available when the page has no equivalent table.
- Use `embedded: true` inside an existing panel. Set `showData: false` when that panel already includes an equivalent table, as on the Progress page.
- The plot supports mouse hover, touch selection, and Left, Right, Home, and End when focused. The selected label and exact values appear below it. The graph uses the active Atlas theme and resizes with its container.

For progress charts, use dated check-in records. A modeled hypothetical can be graphed separately when it is clearly labeled as a scenario.
