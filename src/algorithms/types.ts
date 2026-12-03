import type { GridState } from '../grid/types'

export type AlgorithmId = 'astar' | 'dijkstra'

/** Uses the existing fixed 15×11 grid and its row-major cell indices. */
export type PathfindingInput = GridState

export interface PathfindingResult {
  // Results own their arrays; callers may mutate them without affecting another run.
  readonly visitedOrder: number[]
  readonly shortestPath: number[]
  readonly pathLength: number | null
  readonly found: boolean
}
