import { STATUS_LABEL } from '../playback/constants'
import type { PlaybackSnapshot } from '../playback/types'

export function Metrics({ playback }: { playback: PlaybackSnapshot }) {
  const length = playback.status === 'completed' ? playback.result?.pathLength : null
  const metrics = [
    { label: 'Nodes visited', value: playback.visited.length, unit: 'nodes', detail: 'Expanded nodes revealed' },
    { label: 'Path length', value: length ?? '—', unit: 'moves', detail: 'Start to destination' },
    { label: 'Path cost', value: length ?? '—', unit: 'cost', detail: 'Uniform cost of 1 per move' },
    { label: 'Status', value: STATUS_LABEL[playback.status], unit: '', detail: playback.status === 'unreachable' ? 'Destination is unreachable' : 'Current visualization state' },
  ]
  return (
    <section className="metrics" aria-label="Search metrics">
      {metrics.map(({ label, value, unit, detail }) => (
        <article className="panel metric" key={label}>
          <h3>{label}</h3>
          <p>
            <span className={label === 'Status' ? 'metric-status' : undefined}>{value}</span>
            <small>{unit}</small>
          </p>
          <span className="metric-detail">{detail}</span>
        </article>
      ))}
    </section>
  )
}
