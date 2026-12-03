import { memo } from 'react'
import { COLUMNS } from '../grid/constants'
import type { CellVisual } from '../grid/types'
import { Icon } from './Icon'

interface GridCellProps {
  cell: number
  visual: CellVisual
  focused: boolean
}

export const GridCell = memo(function GridCell({ cell, visual, focused }: GridCellProps) {
  const row = Math.floor(cell / COLUMNS) + 1
  const column = cell % COLUMNS + 1
  const label = visual === 'end' ? 'destination' : visual

  return (
    <div role="gridcell" aria-colindex={column}>
      <button
        type="button"
        data-cell={cell}
        className={`cell cell-${visual}`}
        tabIndex={focused ? 0 : -1}
        aria-label={`Row ${row}, column ${column}, ${label}`}
      >
        {visual === 'start' && <Icon name="start" />}
        {visual === 'end' && <Icon name="end" />}
      </button>
    </div>
  )
})
