import { COLUMNS } from '../grid/constants'
import { search } from './search'
import type { PathfindingInput, PathfindingResult } from './types'

function manhattan(cell: number, destination: number): number {
  return Math.abs(Math.floor(cell / COLUMNS) - Math.floor(destination / COLUMNS))
    + Math.abs(cell % COLUMNS - destination % COLUMNS)
}

/** Manhattan is admissible and consistent for four-way, unit-cost movement. */
export function astar(input: PathfindingInput): PathfindingResult {
  return search(input, manhattan)
}
