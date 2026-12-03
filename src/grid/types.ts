export type Tool = 'wall' | 'erase' | 'start' | 'end'
export type CellKind = 'empty' | 'wall' | 'start' | 'end'
export type CellVisual = CellKind | 'visited' | 'path'

export interface GridState {
  readonly walls: ReadonlySet<number>
  readonly start: number
  readonly end: number
}

export type GridAction =
  | { type: 'edit'; cell: number; tool: Tool }
  | { type: 'clear-walls' }
  | { type: 'reset' }
