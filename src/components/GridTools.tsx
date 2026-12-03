import type { Tool } from '../grid/types'
import { Icon } from './Icon'

const TOOLS: readonly { id: Tool; label: string; hint: string }[] = [
  { id: 'wall', label: 'Draw walls', hint: 'Block a cell' },
  { id: 'erase', label: 'Erase', hint: 'Clear a wall' },
  { id: 'start', label: 'Place start', hint: 'Set the origin' },
  { id: 'end', label: 'Destination', hint: 'Set the target' },
]

interface GridToolsProps {
  tool: Tool
  setTool: (tool: Tool) => void
  clearWalls: () => void
  wallCount: number
}

export function GridTools({ tool, setTool, clearWalls, wallCount }: GridToolsProps) {
  return (
    <section className="control-section">
      <h2><span className="section-number">02</span> Shape your grid</h2>
      <div className="tool-list" role="group" aria-label="Editing tool">
        {TOOLS.map(({ id, label, hint }) => (
          <button
            type="button"
            key={id}
            className={`tool-button ${tool === id ? 'selected' : ''}`}
            aria-pressed={tool === id}
            onClick={() => setTool(id)}
          >
            <span className={`tool-icon ${id}`}><Icon name={id} /></span>
            <span><strong>{label}</strong><small>{hint}</small></span>
            <span className="selection-dot" />
          </button>
        ))}
      </div>
      <button type="button" className="text-button clear-button" onClick={clearWalls} disabled={wallCount === 0}>
        <Icon name="erase" />Clear walls<span>{wallCount}</span>
      </button>
    </section>
  )
}
