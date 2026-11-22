import { useEffect, useReducer, useState, useSyncExternalStore } from 'react'
import { astar, dijkstra } from './algorithms'
import { createPlaybackController, STATUS_LABEL } from './playback/controller'
import { ControlPanel } from './components/ControlPanel'
import { Grid } from './components/Grid'
import { Icon } from './components/Icon'
import { Metrics } from './components/Metrics'
import { COLUMNS, ROWS, createGrid, gridReducer } from './grid/model'
import type { GridAction, Tool } from './grid/model'

const toolDescriptions: Record<Tool, string> = {
  wall: 'Click or drag to draw walls. Click a wall to erase.',
  erase: 'Click or drag across walls to erase them.',
  start: 'Select a cell to place your starting point.',
  end: 'Select a cell to place your destination.',
}

export default function App() {
  const [grid, dispatch] = useReducer(gridReducer, undefined, createGrid)
  const [tool, setTool] = useState<Tool>('wall')
  const [algorithm, setAlgorithm] = useState('astar')
  const [player] = useState(createPlaybackController)
  const playback = useSyncExternalStore(player.subscribe, player.getSnapshot)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => { if (preference.matches) player.finish() }
    preference.addEventListener('change', onChange)
    return () => {
      preference.removeEventListener('change', onChange)
      player.cancel()
    }
  }, [player])

  function editGrid(action: GridAction) {
    player.cancel()
    dispatch(action)
  }

  function changeAlgorithm(value: string) {
    player.cancel()
    setAlgorithm(value)
  }

  function run() {
    try {
      const result = algorithm === 'astar' ? astar(grid) : dijkstra(grid)
      player.start(result, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch (error) {
      player.fail(error instanceof Error ? error.message : 'Unable to search this grid.')
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header"><div className="header-inner"><a className="brand" href="#main" aria-label="AlphaDev Academy, skip to lab"><span>Alpha<span className="brand-accent">Dev</span></span><span className="brand-academy">ACADEMY</span></a><div className="header-divider" /><span className="header-label">THE ALGORITHM SERIES</span><span className="header-badge"><span className="status-dot" />Interactive learning lab</span></div></header>
      <main id="main" className="main-content" tabIndex={-1}>
        <div className="intro"><div><p className="eyebrow intro-eyebrow">EXPLORE. EXPERIMENT. UNDERSTAND.</p><h1>Pathfinding <span>Algorithm Lab</span><span className="title-dot">.</span></h1><p className="intro-description">Build a world of possibilities. Discover how algorithms find their way.</p></div><div className="milestone"><span className="milestone-number">M3</span><span>ALGORITHMS IN MOTION<strong>Explore the search</strong></span></div></div>
        <div className="workspace">
          <ControlPanel tool={tool} setTool={setTool} algorithm={algorithm} setAlgorithm={changeAlgorithm} wallCount={grid.walls.size} clearWalls={() => editGrid({ type: 'clear-walls' })} reset={() => editGrid({ type: 'reset' })} playback={playback} run={run} pause={player.pause} resume={player.resume} resetVisualization={player.cancel} setSpeed={player.setSpeed} />
          <div className="canvas-column">
            <section className="panel canvas-panel" aria-labelledby="canvas-title">
              <div className="canvas-header"><div><span className="canvas-icon"><Icon name="grid" /></span><h2 id="canvas-title">The playground</h2><span className="grid-dimensions">{COLUMNS} × {ROWS}</span></div><span className="editable-badge"><span className="status-dot" />{playback.status === 'idle' ? 'EDIT MODE' : STATUS_LABEL[playback.status].toUpperCase()}</span></div>
              <div className="canvas-hint" aria-live="polite"><Icon name={tool} /><span>{toolDescriptions[tool]}</span></div>
              <div className="grid-surround"><div className="grid-axis"><span>01</span><span>15</span></div><Grid state={grid} tool={tool} dispatch={editGrid} visited={playback.visited} path={playback.path} /><div className="canvas-coordinates"><span>165 cells · orthogonal grid</span><span>{grid.walls.size} walls placed</span></div></div>
              <div className="legend" aria-label="Grid state legend"><span className="legend-label">LEGEND</span><span><i className="swatch start"><Icon name="start" /></i>Start</span><span><i className="swatch end"><Icon name="end" /></i>Destination</span><span><i className="swatch wall" />Wall</span><span><i className="swatch visited" />Visited</span><span><i className="swatch path" />Path</span></div>
            </section>
            <Metrics playback={playback} />
            <p className="keyboard-help" id="grid-help"><span className="key-label">KEYBOARD</span><span><kbd>Tab</kbd> to grid · <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> to move · <kbd>Space</kbd> / <kbd>Enter</kbd> to apply tool · <kbd>Del</kbd> to erase</span></p>
            <p className="sr-only" role="status">{grid.walls.size} walls. Start at row {Math.floor(grid.start / COLUMNS) + 1}, column {grid.start % COLUMNS + 1}. Destination at row {Math.floor(grid.end / COLUMNS) + 1}, column {grid.end % COLUMNS + 1}.</p>
          </div>
        </div>
        <footer className="site-footer"><span>AlphaDev Academy <span className="footer-slash">/</span> Learn by building.</span><span>PATHFINDING LAB <span className="footer-dot">·</span> PLAYBACK v0.3</span></footer>
      </main>
    </div>
  )
}
