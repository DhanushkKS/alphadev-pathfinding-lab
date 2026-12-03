import { CELL_COUNT, COLUMNS, ROWS } from '../grid/constants'
import type { PathfindingInput, PathfindingResult } from './types'

type Heuristic = (cell: number, destination: number) => number

function validIndex(cell: number): boolean {
  return Number.isInteger(cell) && cell >= 0 && cell < CELL_COUNT
}

/** Validate before expansion, including walls that the search might never reach. */
function validatedWalls(input: PathfindingInput): ReadonlySet<number> {
  if (!input || typeof input !== 'object' || !validIndex(input.start) || !validIndex(input.end)) {
    throw new RangeError(`Start and destination must be integer indices in [0, ${CELL_COUNT - 1}].`)
  }
  if (!input.walls || typeof input.walls.has !== 'function'
    || typeof input.walls[Symbol.iterator] !== 'function') {
    throw new RangeError('Walls must be an iterable ReadonlySet of cell indices.')
  }
  const walls = new Set<number>()
  for (const wall of input.walls) {
    if (!validIndex(wall)) throw new RangeError('Every wall must be a valid integer cell index.')
    walls.add(wall)
  }
  if (walls.has(input.start) || walls.has(input.end)) {
    throw new RangeError('Start and destination must not be walls.')
  }
  return walls
}

/** Stable order: up, right, down, left. Column checks prevent row wrapping. */
function neighbors(cell: number): number[] {
  const row = Math.floor(cell / COLUMNS)
  const column = cell % COLUMNS
  const result: number[] = []
  if (row > 0) result.push(cell - COLUMNS)
  if (column < COLUMNS - 1) result.push(cell + 1)
  if (row < ROWS - 1) result.push(cell + COLUMNS)
  if (column > 0) result.push(cell - 1)
  return result
}

function reconstruct(parents: ReadonlyMap<number, number>, destination: number): number[] {
  const path = [destination]
  let parent = parents.get(destination)
  while (parent !== undefined) {
    path.push(parent)
    parent = parents.get(parent)
  }
  return path.reverse()
}

/**
 * Shared label-setting search for zero or consistent Manhattan heuristics.
 * A linear frontier scan is sufficient for 165 cells (O(V² + E), O(V) space).
 * Set iteration preserves discovery order for equal priorities; improvements
 * preserve a node's place in that order. Strict relaxations keep the first
 * equal-cost parent. There are no stale frontier entries or duplicate expansions.
 */
export function search(input: PathfindingInput, heuristic: Heuristic): PathfindingResult {
  const walls = validatedWalls(input)
  const { start, end } = input
  const frontier = new Set([start])
  const expanded = new Set<number>()
  const distances = new Map<number, number>([[start, 0]])
  const parents = new Map<number, number>()
  const visitedOrder: number[] = []

  while (frontier.size > 0) {
    let current = start
    let bestPriority = Infinity
    for (const cell of frontier) {
      const priority = (distances.get(cell) ?? Infinity) + heuristic(cell, end)
      if (priority < bestPriority) {
        bestPriority = priority
        current = cell
      }
    }
    frontier.delete(current)
    expanded.add(current)
    visitedOrder.push(current)

    // Count the settled destination as expanded, but stop before its outgoing edges.
    if (current === end) {
      const shortestPath = reconstruct(parents, end)
      return { visitedOrder, shortestPath, pathLength: shortestPath.length - 1, found: true }
    }

    const nextDistance = (distances.get(current) ?? Infinity) + 1
    for (const neighbor of neighbors(current)) {
      if (walls.has(neighbor) || expanded.has(neighbor)) continue
      if (nextDistance < (distances.get(neighbor) ?? Infinity)) {
        distances.set(neighbor, nextDistance)
        parents.set(neighbor, current)
        frontier.add(neighbor)
      }
    }
  }

  return { visitedOrder, shortestPath: [], pathLength: null, found: false }
}
