import type { GridState } from '../grid/model'

/** Uses the existing fixed 15×11 grid and its row-major cell indices. */
export type PathfindingInput = GridState

export interface PathfindingResult {
  visitedOrder: number[]
  shortestPath: number[]
  pathLength: number | null
  found: boolean
}
