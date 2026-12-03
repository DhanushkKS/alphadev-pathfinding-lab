import type { AlgorithmId } from '../algorithms/types'
import type { Tool } from '../grid/types'
import type { PlaybackSnapshot, Speed } from '../playback/types'
import { GridTools } from './GridTools'
import { PlaybackControls } from './PlaybackControls'

interface ControlPanelProps {
  tool: Tool
  setTool: (tool: Tool) => void
  algorithm: AlgorithmId
  setAlgorithm: (algorithm: AlgorithmId) => void
  clearWalls: () => void
  reset: () => void
  wallCount: number
  playback: PlaybackSnapshot
  run: () => void
  pause: () => void
  resume: () => void
  resetVisualization: () => void
  setSpeed: (speed: Speed) => void
}

export function ControlPanel({
  tool, setTool, algorithm, setAlgorithm, clearWalls, reset, wallCount,
  playback, run, pause, resume, resetVisualization, setSpeed,
}: ControlPanelProps) {
  return (
    <aside className="panel control-panel" aria-label="Lab controls">
      <div className="panel-heading">
        <span className="eyebrow">WORKSPACE</span><span className="small-tag">01</span>
      </div>
      <section className="control-section">
        <h2><span className="section-number">01</span> Choose an algorithm</h2>
        <label className="sr-only" htmlFor="algorithm">Algorithm</label>
        <select id="algorithm" value={algorithm} onChange={(event) => {
          const value = event.target.value
          if (value === 'astar' || value === 'dijkstra') setAlgorithm(value)
        }}>
          <option value="astar">A* Search</option>
          <option value="dijkstra">Dijkstra’s Algorithm</option>
        </select>
        <p className="algorithm-description">
          {algorithm === 'astar'
            ? 'Goal-directed search using distance and a heuristic to guide the way.'
            : 'Explore by shortest known distance to find a lowest-cost route.'}
        </p>
        <span className="availability">Four directions · uniform movement cost</span>
      </section>
      <GridTools tool={tool} setTool={setTool} clearWalls={clearWalls} wallCount={wallCount} />
      <PlaybackControls
        status={playback.status}
        speed={playback.speed}
        error={playback.error}
        run={run}
        pause={pause}
        resume={resume}
        reset={reset}
        resetVisualization={resetVisualization}
        setSpeed={setSpeed}
      />
      <div className="sidebar-note">
        <span className="status-dot" />
        <span>Your canvas. Your experiment.<br /><strong>Start by building a challenge.</strong></span>
      </div>
    </aside>
  )
}
