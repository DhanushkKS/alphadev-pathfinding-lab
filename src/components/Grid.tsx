import { useRef, useState } from 'react'
import type { Dispatch, KeyboardEvent, PointerEvent } from 'react'
import { adjacentCell, cellKind, COLUMNS, ROWS } from '../grid/model'
import type { GridAction, GridState, Tool } from '../grid/model'
import { Icon } from './Icon'

const kindLabels = { empty: 'empty', wall: 'wall', start: 'start', end: 'destination' }

export function Grid({ state, tool, dispatch, visited, path }: {
  state: GridState; tool: Tool; dispatch: Dispatch<GridAction>
  visited: readonly number[]; path: readonly number[]
}) {
  const visitedCells = new Set(visited)
  const pathCells = new Set(path)
  const [focused, setFocused] = useState(state.start)
  const dragTool = useRef<Tool | null>(null)
  const lastCell = useRef<number | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  function edit(cell: number, selectedTool: Tool) {
    dispatch({ type: 'edit', cell, tool: selectedTool })
  }

  function getCell(target: Element | null): number | null {
    const element = target?.closest<HTMLElement>('[data-cell]')
    return element && gridRef.current?.contains(element) ? Number(element.dataset.cell) : null
  }

  function beginPaint(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return
    const cell = getCell(event.target as Element)
    if (cell === null) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    setFocused(cell)
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${cell}"]`)?.focus()
    const selectedTool = tool === 'wall' && state.walls.has(cell) ? 'erase' : tool
    edit(cell, selectedTool)
    dragTool.current = selectedTool === 'wall' || selectedTool === 'erase' ? selectedTool : null
    lastCell.current = cell
  }

  function paint(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || !event.currentTarget.hasPointerCapture(event.pointerId) || !dragTool.current) return
    const cell = getCell(document.elementFromPoint(event.clientX, event.clientY))
    if (cell !== null && cell !== lastCell.current) {
      edit(cell, dragTool.current)
      lastCell.current = cell
    }
  }

  function stopPaint(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return
    dragTool.current = null
    lastCell.current = null
  }

  function onKey(event: KeyboardEvent<HTMLButtonElement>, cell: number) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      const next = adjacentCell(cell, event.key)
      setFocused(next)
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${next}"]`)?.focus()
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      edit(cell, tool === 'wall' && state.walls.has(cell) ? 'erase' : tool)
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      edit(cell, 'erase')
    }
  }

  return (
    <div className={`grid-board tool-${tool}`} ref={gridRef} role="grid" aria-label="Pathfinding editor, 11 rows and 15 columns" aria-describedby="grid-help" aria-rowcount={ROWS} aria-colcount={COLUMNS}
      onPointerDown={beginPaint} onPointerMove={paint} onPointerUp={stopPaint} onPointerCancel={stopPaint} onLostPointerCapture={stopPaint}>
      {Array.from({ length: ROWS }, (_, row) => (
        <div className="grid-row" role="row" aria-rowindex={row + 1} key={row}>
          {Array.from({ length: COLUMNS }, (_, column) => {
            const cell = row * COLUMNS + column
            const kind = cellKind(state, cell)
            const visual = kind === 'empty' ? (pathCells.has(cell) ? 'path' : visitedCells.has(cell) ? 'visited' : 'empty') : kind
            return (
              <div role="gridcell" aria-colindex={column + 1} key={cell}>
                <button type="button" data-cell={cell} className={`cell cell-${visual}`} tabIndex={focused === cell ? 0 : -1}
                  aria-label={`Row ${row + 1}, column ${column + 1}, ${visual === 'visited' || visual === 'path' ? visual : kindLabels[kind]}`}
                  onFocus={() => setFocused(cell)} onKeyDown={(event) => onKey(event, cell)}
                  onClick={(event) => { if (event.detail === 0) edit(cell, tool === 'wall' && state.walls.has(cell) ? 'erase' : tool) }}>
                  {kind === 'start' && <Icon name="start" />}
                  {kind === 'end' && <Icon name="end" />}
                </button>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
