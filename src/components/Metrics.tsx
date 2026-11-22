const metrics = [
  { label: 'Nodes visited', unit: 'nodes', detail: 'Search coverage' },
  { label: 'Path length', unit: 'cells', detail: 'Start to destination' },
  { label: 'Path cost', unit: 'cost', detail: 'Total traversal cost' },
  { label: 'Execution time', unit: 'ms', detail: 'Algorithm runtime' },
]

export function Metrics() {
  return <section className="metrics" aria-label="Search metrics, available after algorithm implementation">{metrics.map(({ label, unit, detail }) => <article className="panel metric" key={label}><h3>{label}</h3><p><span aria-label="Not available">—</span><small>{unit}</small></p><span className="metric-detail">{detail}</span></article>)}</section>
}
