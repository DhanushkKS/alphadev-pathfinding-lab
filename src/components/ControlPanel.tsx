import { Icon } from './Icon'
import type { Tool } from '../grid/model'

const tools: { id: Tool; label: string; hint: string }[] = [
  { id: 'wall', label: 'Draw walls', hint: 'Block a cell' },
  { id: 'erase', label: 'Erase', hint: 'Clear a wall' },
  { id: 'start', label: 'Place start', hint: 'Set the origin' },
  { id: 'end', label: 'Destination', hint: 'Set the target' },
]

export function ControlPanel({ tool, setTool, algorithm, setAlgorithm, clearWalls, reset, wallCount }: {
  tool: Tool; setTool: (tool: Tool) => void; algorithm: string; setAlgorithm: (algorithm: string) => void
  clearWalls: () => void; reset: () => void; wallCount: number
}) {
  return (
    <aside className="panel control-panel" aria-label="Lab controls">
      <div className="panel-heading"><span className="eyebrow">WORKSPACE</span><span className="small-tag">01</span></div>
      <section className="control-section">
        <h2><span className="section-number">01</span> Choose an algorithm</h2>
        <label className="sr-only" htmlFor="algorithm">Algorithm</label>
        <select id="algorithm" value={algorithm} onChange={(event) => setAlgorithm(event.target.value)}>
          <option value="astar">A* Search</option><option value="dijkstra">Dijkstra’s Algorithm</option>
        </select>
        <p className="algorithm-description">{algorithm === 'astar' ? 'Goal-directed search using distance and a heuristic to guide the way.' : 'Explore by shortest known distance to find a lowest-cost route.'}</p>
        <span className="availability">Implementation in a future milestone</span>
      </section>
      <section className="control-section">
        <h2><span className="section-number">02</span> Shape your grid</h2>
        <div className="tool-list" role="group" aria-label="Editing tool">
          {tools.map(({ id, label, hint }) => <button type="button" key={id} className={`tool-button ${tool === id ? 'selected' : ''}`} aria-pressed={tool === id} onClick={() => setTool(id)}><span className={`tool-icon ${id}`}><Icon name={id} /></span><span><strong>{label}</strong><small>{hint}</small></span><span className="selection-dot" /></button>)}
        </div>
        <button type="button" className="text-button clear-button" onClick={clearWalls} disabled={wallCount === 0}><Icon name="erase" />Clear walls<span>{wallCount}</span></button>
      </section>
      <section className="control-section playback-section" aria-describedby="playback-note">
        <div className="section-title"><h2><span className="section-number">03</span> Run the search</h2><span className="small-tag">SOON</span></div>
        <button type="button" className="run-button" disabled><Icon name="play" />Visualize algorithm</button>
        <div className="transport"><button type="button" disabled><Icon name="pause" />Pause</button><button type="button" disabled><Icon name="step" />Step</button><button type="button" className="reset-button" onClick={reset} title="Clear walls and restore start and destination"><Icon name="reset" />Reset grid</button></div>
        <p id="playback-note" className="fine-print">Search and playback are not available in M1.</p>
      </section>
      <div className="sidebar-note"><span className="status-dot" /><span>Your canvas. Your experiment.<br /><strong>Start by building a challenge.</strong></span></div>
    </aside>
  )
}
