import type { Dispatch } from 'react'
import { CELL_COUNT, COLUMNS, ROWS } from '../grid/constants'
import type { GridAction, GridState, Tool } from '../grid/types'
import { STATUS_LABEL } from '../playback/constants'
import type { PlaybackSnapshot } from '../playback/types'
import { Grid } from './Grid'
import { Icon } from './Icon'

const TOOL_DESCRIPTIONS: Readonly<Record<Tool, string>> = {
  wall: 'Click or drag to draw walls. Click a wall to erase.',
  erase: 'Click or drag across walls to erase them.',
  start: 'Select a cell to place your starting point.',
  end: 'Select a cell to place your destination.',
}

interface PlaygroundProps {
  grid: GridState
  tool: Tool
  editGrid: Dispatch<GridAction>
  playback: PlaybackSnapshot
}

export function Playground({ grid, tool, editGrid, playback }: PlaygroundProps) {
  return (
    <section className="panel canvas-panel" aria-labelledby="canvas-title">
      <div className="canvas-header">
        <div>
          <span className="canvas-icon"><Icon name="grid" /></span>
          <h2 id="canvas-title">The playground</h2>
          <span className="grid-dimensions">{COLUMNS} × {ROWS}</span>
        </div>
        <span className="editable-badge">
          <span className="status-dot" />
          {playback.status === 'idle' ? 'EDIT MODE' : STATUS_LABEL[playback.status].toUpperCase()}
        </span>
      </div>
      <div className="canvas-hint" aria-live="polite">
        <Icon name={tool} /><span>{TOOL_DESCRIPTIONS[tool]}</span>
      </div>
      <div className="grid-surround">
        <div className="grid-axis"><span>01</span><span>{COLUMNS}</span></div>
        <div className="grid-stage">
          <Grid state={grid} tool={tool} dispatch={editGrid} visited={playback.visited} path={playback.path} />
        </div>
        <div className="canvas-coordinates">
          <span>{CELL_COUNT} cells · orthogonal grid</span><span>{grid.walls.size} walls placed</span>
        </div>
      </div>
      <div className="legend" aria-label="Grid state legend">
        <span className="legend-label">LEGEND</span>
        <span><i className="swatch start"><Icon name="start" /></i>Start</span>
        <span><i className="swatch end"><Icon name="end" /></i>Destination</span>
        <span><i className="swatch wall" />Wall</span>
        <span><i className="swatch visited" />Visited</span>
        <span><i className="swatch path" />Path</span>
      </div>
    </section>
  )
}
