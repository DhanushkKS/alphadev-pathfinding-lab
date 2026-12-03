export const COLUMNS = 15
export const ROWS = 11
export const CELL_COUNT = COLUMNS * ROWS
export const INITIAL_START = 5 * COLUMNS + 3
export const INITIAL_END = 5 * COLUMNS + 11

export const GRID_ROWS = Array.from({ length: ROWS }, (_, row) =>
  Array.from({ length: COLUMNS }, (_, column) => row * COLUMNS + column),
)

export const NAVIGATION_KEYS: ReadonlySet<string> = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End',
])
