import { describe, expect, it } from 'vitest'
import { adjacentCell, CELL_COUNT, COLUMNS, createGrid, gridReducer } from './model'

describe('grid editing', () => {
  it('updates walls immutably and supports erasing', () => {
    const initial = createGrid()
    const painted = gridReducer(initial, { type: 'edit', cell: 0, tool: 'wall' })
    expect(painted.walls.has(0)).toBe(true)
    expect(initial.walls.size).toBe(0)
    expect(gridReducer(painted, { type: 'edit', cell: 0, tool: 'erase' }).walls.size).toBe(0)
    expect(painted.walls.has(0)).toBe(true)
  })
  it('protects both endpoints from wall painting and erasing', () => {
    const initial = createGrid()
    for (const cell of [initial.start, initial.end]) {
      for (const tool of ['wall', 'erase'] as const) {
        expect(gridReducer(initial, { type: 'edit', cell, tool })).toBe(initial)
      }
    }
  })
  it('moves each endpoint onto a wall by removing the wall without mutating the old state', () => {
    for (const tool of ['start', 'end'] as const) {
      const painted = gridReducer(createGrid(), { type: 'edit', cell: 0, tool: 'wall' })
      const moved = gridReducer(painted, { type: 'edit', cell: 0, tool })
      expect(moved[tool]).toBe(0)
      expect(moved.walls.has(0)).toBe(false)
      expect(painted.walls.has(0)).toBe(true)
    }
  })
  it('does not allow endpoints to overlap or accept invalid cell indices', () => {
    const initial = createGrid()
    expect(gridReducer(initial, { type: 'edit', cell: initial.end, tool: 'start' })).toBe(initial)
    expect(gridReducer(initial, { type: 'edit', cell: initial.start, tool: 'end' })).toBe(initial)
    for (const cell of [-1, CELL_COUNT, 1.5, NaN]) {
      expect(gridReducer(initial, { type: 'edit', cell, tool: 'wall' })).toBe(initial)
    }
  })
  it('clears walls while preserving endpoints and resets to a fresh grid', () => {
    let state = gridReducer(createGrid(), { type: 'edit', cell: 0, tool: 'start' })
    state = gridReducer(state, { type: 'edit', cell: 1, tool: 'wall' })
    const cleared = gridReducer(state, { type: 'clear-walls' })
    expect(cleared.walls.size).toBe(0)
    expect(cleared.start).toBe(0)
    expect(cleared.end).toBe(state.end)
    expect(gridReducer(state, { type: 'reset' })).toEqual(createGrid())
    expect(state.walls.has(1)).toBe(true)
  })
})

describe('keyboard navigation', () => {
  it('keeps arrows within the grid without wrapping rows', () => {
    expect(adjacentCell(0, 'ArrowUp')).toBe(0)
    expect(adjacentCell(0, 'ArrowLeft')).toBe(0)
    expect(adjacentCell(COLUMNS - 1, 'ArrowRight')).toBe(COLUMNS - 1)
    expect(adjacentCell(CELL_COUNT - 1, 'ArrowDown')).toBe(CELL_COUNT - 1)
    expect(adjacentCell(0, 'ArrowDown')).toBe(COLUMNS)
    expect(adjacentCell(COLUMNS, 'ArrowUp')).toBe(0)
    expect(adjacentCell(0, 'ArrowRight')).toBe(1)
    expect(adjacentCell(1, 'ArrowLeft')).toBe(0)
  })
  it('supports row home and end', () => {
    expect(adjacentCell(COLUMNS + 3, 'Home')).toBe(COLUMNS)
    expect(adjacentCell(COLUMNS + 3, 'End')).toBe(COLUMNS * 2 - 1)
  })
})
