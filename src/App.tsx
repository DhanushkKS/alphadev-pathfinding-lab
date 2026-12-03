import { ControlPanel } from './components/ControlPanel'
import { Metrics } from './components/Metrics'
import { Playground } from './components/Playground'
import { COLUMNS } from './grid/constants'
import { usePathfindingLab } from './hooks/usePathfindingLab'

export default function App() {
  const { grid, tool, setTool, algorithm, changeAlgorithm, editGrid, run, player, playback } = usePathfindingLab()

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#main" aria-label="AlphaDev Academy, skip to lab">
            <span>Alpha<span className="brand-accent">Dev</span></span>
            <span className="brand-academy">ACADEMY</span>
          </a>
          <div className="header-divider" />
          <span className="header-label">THE ALGORITHM SERIES</span>
          <span className="header-badge"><span className="status-dot" />Interactive learning lab</span>
        </div>
      </header>
      <main id="main" className="main-content" tabIndex={-1}>
        <div className="intro">
          <div>
            <p className="eyebrow intro-eyebrow">EXPLORE. EXPERIMENT. UNDERSTAND.</p>
            <h1>Pathfinding <span>Algorithm Lab</span><span className="title-dot">.</span></h1>
            <p className="intro-description">Build a world of possibilities. Discover how algorithms find their way.</p>
          </div>
          <div className="milestone">
            <span className="milestone-number">LAB</span>
            <span>ALGORITHMS IN MOTION<strong>Explore the search</strong></span>
          </div> 
        </div>
        <div className="workspace">
          <ControlPanel
            tool={tool}
            setTool={setTool}
            algorithm={algorithm}
            setAlgorithm={changeAlgorithm}
            wallCount={grid.walls.size}
            clearWalls={() => editGrid({ type: 'clear-walls' })}
            reset={() => editGrid({ type: 'reset' })}
            playback={playback}
            run={run}
            pause={player.pause}
            resume={player.resume}
            resetVisualization={player.cancel}
            setSpeed={player.setSpeed}
          />
          <div className="canvas-column">
            <Playground grid={grid} tool={tool} editGrid={editGrid} playback={playback} />
            <Metrics playback={playback} />
            <p className="keyboard-help" id="grid-help"><span className="key-label">KEYBOARD</span><span><kbd>Tab</kbd> to grid · <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> to move · <kbd>Space</kbd> / <kbd>Enter</kbd> to apply tool · <kbd>Del</kbd> to erase</span></p>
            <p className="sr-only" role="status">{grid.walls.size} walls. Start at row {Math.floor(grid.start / COLUMNS) + 1}, column {grid.start % COLUMNS + 1}. Destination at row {Math.floor(grid.end / COLUMNS) + 1}, column {grid.end % COLUMNS + 1}.</p>
          </div>
        </div>
        <footer className="site-footer">
          <span>AlphaDev Academy <span className="footer-slash">/</span> Learn by building.</span>
          <span>PATHFINDING LAB <span className="footer-dot">·</span> INTERACTIVE LEARNING</span>
        </footer>
      </main>
    </div>
  )
}
