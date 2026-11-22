import { search } from './search'
import type { PathfindingInput, PathfindingResult } from './types'

/** Uniform-cost Dijkstra. Invalid inputs throw RangeError before any expansion. */
export function dijkstra(input: PathfindingInput): PathfindingResult {
  return search(input, () => 0)
}
