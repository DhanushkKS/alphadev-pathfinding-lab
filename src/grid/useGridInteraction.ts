import { useRef, useState } from 'react'
import type { Dispatch, FocusEvent, KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import { NAVIGATION_KEYS } from './constants'
import { adjacentCell } from './model'
import type { GridAction, GridState, Tool } from './types'

export function useGridInteraction(state: GridState, tool: Tool, dispatch: Dispatch<GridAction>) {
  const [focused, setFocused] = useState(state.start)
  const dragTool = useRef<Tool | null>(null)
  const lastCell = useRef<number | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  function getCell(target: EventTarget | null): number | null {
    if (!(target instanceof Element)) return null
    const element = target.closest<HTMLElement>('[data-cell]')
    return element && gridRef.current?.contains(element) ? Number(element.dataset.cell) : null
  }

  function focusCell(cell: number) {
    setFocused(cell)
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${cell}"]`)?.focus()
  }

  function edit(cell: number, selectedTool: Tool) {
    dispatch({ type: 'edit', cell, tool: selectedTool })
  }

  function selectedTool(cell: number): Tool {
    return tool === 'wall' && state.walls.has(cell) ? 'erase' : tool
  }

  function beginPaint(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return
    const cell = getCell(event.target)
    if (cell === null) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    focusCell(cell)
    const paintTool = selectedTool(cell)
    edit(cell, paintTool)
    dragTool.current = paintTool === 'wall' || paintTool === 'erase' ? paintTool : null
    lastCell.current = cell
  }

  function paint(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || !event.currentTarget.hasPointerCapture(event.pointerId) || !dragTool.current) return
    const cell = getCell(document.elementFromPoint(event.clientX, event.clientY))
    if (cell === null || cell === lastCell.current) return
    edit(cell, dragTool.current)
    lastCell.current = cell
  }

  function stopPaint(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return
    dragTool.current = null
    lastCell.current = null
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const cell = getCell(event.target)
    if (cell === null) return
    if (NAVIGATION_KEYS.has(event.key)) {
      event.preventDefault()
      focusCell(adjacentCell(cell, event.key))
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      edit(cell, selectedTool(cell))
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      edit(cell, 'erase')
    }
  }

  function onClick(event: MouseEvent<HTMLDivElement>) {
    const cell = getCell(event.target)
    if (cell !== null && event.detail === 0) edit(cell, selectedTool(cell))
  }

  function onFocus(event: FocusEvent<HTMLDivElement>) {
    const cell = getCell(event.target)
    if (cell !== null) setFocused(cell)
  }

  return {
    focused,
    gridRef,
    handlers: {
      onPointerDown: beginPaint,
      onPointerMove: paint,
      onPointerUp: stopPaint,
      onPointerCancel: stopPaint,
      onLostPointerCapture: stopPaint,
      onKeyDown,
      onClick,
      onFocus,
    },
  }
}
