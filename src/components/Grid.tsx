import { memo, useMemo } from 'react'
import type { CSSProperties, Dispatch } from 'react'
import { COLUMNS, GRID_ROWS, ROWS } from '../grid/constants'
import { cellKind } from '../grid/model'
import type { CellVisual, GridAction, GridState, Tool } from '../grid/types'
import { useGridInteraction } from '../grid/useGridInteraction'
import { GridCell } from './GridCell'

const GRID_STYLE: CSSProperties & { '--grid-columns': number; '--grid-rows': number } = {
  '--grid-columns': COLUMNS,
  '--grid-rows': ROWS,
}

interface GridProps {
  state: GridState
  tool: Tool
  dispatch: Dispatch<GridAction>
  visited: readonly number[]
  path: readonly number[]
}

export const Grid = memo(function Grid({ state, tool, dispatch, visited, path }: GridProps) {
  const visitedCells = useMemo(() => new Set(visited), [visited])
  const pathCells = useMemo(() => new Set(path), [path])
  const { focused, gridRef, handlers } = useGridInteraction(state, tool, dispatch)

  function visualFor(cell: number): CellVisual {
    const kind = cellKind(state, cell)
    if (kind !== 'empty') return kind
    if (pathCells.has(cell)) return 'path'
    return visitedCells.has(cell) ? 'visited' : 'empty'
  }

  return (
    <div
      className={`grid-board tool-${tool}`}
      style={GRID_STYLE}
      ref={gridRef}
      role="grid"
      aria-label={`Pathfinding editor, ${ROWS} rows and ${COLUMNS} columns`}
      aria-describedby="grid-help"
      aria-rowcount={ROWS}
      aria-colcount={COLUMNS}
      {...handlers}
    >
      {GRID_ROWS.map((cells, row) => (
        <div className="grid-row" role="row" aria-rowindex={row + 1} key={row}>
          {cells.map((cell) => (
            <GridCell key={cell} cell={cell} visual={visualFor(cell)} focused={focused === cell} />
          ))}
        </div>
      ))}
    </div>
  )
})
