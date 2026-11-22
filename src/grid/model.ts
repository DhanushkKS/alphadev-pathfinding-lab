export const COLUMNS = 15
export const ROWS = 11
export const CELL_COUNT = COLUMNS * ROWS

export type Tool = 'wall' | 'erase' | 'start' | 'end'
export type CellKind = 'empty' | 'wall' | 'start' | 'end'
export interface GridState {
  readonly walls: ReadonlySet<number>
  readonly start: number
  readonly end: number
}
export type GridAction =
  | { type: 'edit'; cell: number; tool: Tool }
  | { type: 'clear-walls' }
  | { type: 'reset' }

export function createGrid(): GridState {
  return { walls: new Set<number>(), start: 5 * COLUMNS + 3, end: 5 * COLUMNS + 11 }
}

export function cellKind(state: GridState, cell: number): CellKind {
  if (cell === state.start) return 'start'
  if (cell === state.end) return 'end'
  return state.walls.has(cell) ? 'wall' : 'empty'
}

export function gridReducer(state: GridState, action: GridAction): GridState {
  if (action.type === 'reset') return createGrid()
  if (action.type === 'clear-walls') return { ...state, walls: new Set<number>() }
  const { cell, tool } = action
  if (!Number.isInteger(cell) || cell < 0 || cell >= CELL_COUNT) return state
  if (tool === 'start' || tool === 'end') {
    // Endpoints always remain distinct; moving onto a wall clears that wall.
    if (cell === (tool === 'start' ? state.end : state.start)) return state
    const walls = new Set(state.walls)
    walls.delete(cell)
    return { ...state, [tool]: cell, walls }
  }
  if (cell === state.start || cell === state.end) return state
  if (state.walls.has(cell) === (tool === 'wall')) return state
  const walls = new Set(state.walls)
  if (tool === 'wall') walls.add(cell)
  else walls.delete(cell)
  return { ...state, walls }
}

export function adjacentCell(cell: number, key: string): number {
  const row = Math.floor(cell / COLUMNS)
  const column = cell % COLUMNS
  switch (key) {
    case 'ArrowUp': return row > 0 ? cell - COLUMNS : cell
    case 'ArrowDown': return row < ROWS - 1 ? cell + COLUMNS : cell
    case 'ArrowLeft': return column > 0 ? cell - 1 : cell
    case 'ArrowRight': return column < COLUMNS - 1 ? cell + 1 : cell
    case 'Home': return row * COLUMNS
    case 'End': return row * COLUMNS + COLUMNS - 1
    default: return cell
  }
}
