import { Icon } from './Icon'
import type { Tool } from '../grid/model'
import { STATUS_LABEL } from '../playback/controller'
import type { PlaybackSnapshot, Speed } from '../playback/controller'

const tools: { id: Tool; label: string; hint: string }[] = [
  { id: 'wall', label: 'Draw walls', hint: 'Block a cell' },
  { id: 'erase', label: 'Erase', hint: 'Clear a wall' },
  { id: 'start', label: 'Place start', hint: 'Set the origin' },
  { id: 'end', label: 'Destination', hint: 'Set the target' },
]

export function ControlPanel({ tool, setTool, algorithm, setAlgorithm, clearWalls, reset, wallCount, playback, run, pause, resume, resetVisualization, setSpeed }: {
  tool: Tool; setTool: (tool: Tool) => void; algorithm: string; setAlgorithm: (algorithm: string) => void
  clearWalls: () => void; reset: () => void; wallCount: number
  playback: PlaybackSnapshot; run: () => void; pause: () => void; resume: () => void
  resetVisualization: () => void; setSpeed: (speed: Speed) => void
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
        <span className="availability">Four directions · uniform movement cost</span>
      </section>
      <section className="control-section">
        <h2><span className="section-number">02</span> Shape your grid</h2>
        <div className="tool-list" role="group" aria-label="Editing tool">
          {tools.map(({ id, label, hint }) => <button type="button" key={id} className={`tool-button ${tool === id ? 'selected' : ''}`} aria-pressed={tool === id} onClick={() => setTool(id)}><span className={`tool-icon ${id}`}><Icon name={id} /></span><span><strong>{label}</strong><small>{hint}</small></span><span className="selection-dot" /></button>)}
        </div>
        <button type="button" className="text-button clear-button" onClick={clearWalls} disabled={wallCount === 0}><Icon name="erase" />Clear walls<span>{wallCount}</span></button>
      </section>
      <section className="control-section playback-section" aria-describedby="playback-note">
        <div className="section-title"><h2><span className="section-number">03</span> Run the search</h2><span className="small-tag">LIVE</span></div>
        <label className="speed-label" htmlFor="speed">Playback speed</label>
        <select id="speed" className="speed-select" value={playback.speed} onChange={(event) => setSpeed(event.target.value as Speed)}><option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option></select>
        <button type="button" className="run-button" onClick={run} disabled={playback.status === 'running' || playback.status === 'paused'}><Icon name="play" />Run algorithm</button>
        <div className="transport"><button type="button" onClick={playback.status === 'paused' ? resume : pause} disabled={playback.status !== 'running' && playback.status !== 'paused'}><Icon name={playback.status === 'paused' ? 'play' : 'pause'} />{playback.status === 'paused' ? 'Resume' : 'Pause'}</button><button type="button" className="reset-button" onClick={reset} title="Clear walls and restore start and destination"><Icon name="reset" />Reset grid</button><button type="button" className="reset-button visualization-reset" onClick={resetVisualization} disabled={playback.status === 'idle'}><Icon name="reset" />Reset visualization</button></div>
        <p id="playback-note" className="fine-print" role="status">{playback.error ?? (playback.status === 'idle' ? 'Ready. Grid or algorithm edits clear the visualization.' : playback.status === 'unreachable' ? 'No path found. Try opening a route through the walls.' : STATUS_LABEL[playback.status])}</p>
      </section>
      <div className="sidebar-note"><span className="status-dot" /><span>Your canvas. Your experiment.<br /><strong>Start by building a challenge.</strong></span></div>
    </aside>
  )
}
