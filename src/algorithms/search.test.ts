import { describe, expect, it } from 'vitest'
import { CELL_COUNT, COLUMNS, ROWS } from '../grid/model'
import { astar, dijkstra } from './index'
import type { PathfindingInput, PathfindingResult } from './index'

function grid(start = 0, end = 2, walls: readonly number[] = []): PathfindingInput {
  return { start, end, walls: new Set(walls) }
}

function checkResult(input: PathfindingInput, result: PathfindingResult) {
  expect(new Set(result.visitedOrder).size).toBe(result.visitedOrder.length)
  expect(result.visitedOrder[0]).toBe(input.start)
  for (const cell of [...result.visitedOrder, ...result.shortestPath]) {
    expect(Number.isInteger(cell) && cell >= 0 && cell < CELL_COUNT).toBe(true)
    expect(input.walls.has(cell)).toBe(false)
  }
  if (!result.found) {
    expect(result.shortestPath).toEqual([])
    expect(result.pathLength).toBeNull()
    expect(result.visitedOrder).not.toContain(input.end)
    return
  }
  expect(result.shortestPath[0]).toBe(input.start)
  expect(result.shortestPath.at(-1)).toBe(input.end)
  expect(result.visitedOrder.at(-1)).toBe(input.end)
  expect(result.pathLength).toBe(result.shortestPath.length - 1)
  expect(new Set(result.shortestPath).size).toBe(result.shortestPath.length)
  for (const [index, cell] of result.shortestPath.entries()) {
    expect(result.visitedOrder).toContain(cell)
    const next = result.shortestPath[index + 1]
    if (next === undefined) continue
    const rowDelta = Math.abs(Math.floor(cell / COLUMNS) - Math.floor(next / COLUMNS))
    const columnDelta = Math.abs(cell % COLUMNS - next % COLUMNS)
    expect(rowDelta + columnDelta).toBe(1)
  }
}

// Independent FIFO oracle using coordinate pairs; no engine search helpers.
function breadthFirstDistance(input: PathfindingInput): number | null {
  const queue: [number, number, number][] = [[Math.floor(input.start / COLUMNS), input.start % COLUMNS, 0]]
  const seen = new Set([input.start])
  for (let head = 0; head < queue.length; head++) {
    const entry = queue[head]
    if (!entry) throw new Error('Missing BFS queue entry')
    const [row, column, distance] = entry
    if (row * COLUMNS + column === input.end) return distance
    const candidates = [[row - 1, column], [row, column + 1], [row + 1, column], [row, column - 1]] as const
    for (const [r, c] of candidates) {
      if (r < 0 || r >= ROWS || c < 0 || c >= COLUMNS) continue
      const cell = r * COLUMNS + c
      if (seen.has(cell) || input.walls.has(cell)) continue
      seen.add(cell)
      queue.push([r, c, distance + 1])
    }
  }
  return null
}

const invalidInputs: { label: string; input: unknown }[] = [
  { label: 'missing grid', input: undefined },
  { label: 'null grid', input: null },
  { label: 'missing endpoints', input: { walls: new Set() } },
  { label: 'missing walls', input: { start: 0, end: 2 } },
  { label: 'null walls', input: { ...grid(), walls: null } },
  { label: 'non-set walls', input: { ...grid(), walls: [1] } },
  { label: 'non-iterable walls', input: { ...grid(), walls: { has: () => false } } },
  { label: 'blocked start', input: grid(0, 2, [0]) },
  { label: 'blocked destination', input: grid(0, 2, [2]) },
  { label: 'blocked identical endpoints', input: grid(0, 0, [0]) },
]
for (const value of [-1, CELL_COUNT, 1.5, NaN, Infinity, -Infinity, '0', null, undefined]) {
  invalidInputs.push({ label: `invalid start ${String(value)}`, input: { ...grid(), start: value } })
  invalidInputs.push({ label: `invalid destination ${String(value)}`, input: { ...grid(), end: value } })
  invalidInputs.push({ label: `invalid wall ${String(value)}`, input: { ...grid(), walls: new Set([value]) } })
}

for (const [name, algorithm] of [['Dijkstra', dijkstra], ['A*', astar]] as const) {
  describe(name, () => {
    it('returns a straight-line path with both endpoints and an edge count', () => {
      const input = grid(0, 4)
      const result = algorithm(input)
      expect(result.shortestPath).toEqual([0, 1, 2, 3, 4])
      expect(result.pathLength).toBe(4)
      checkResult(input, result)
    })

    it('finds a shortest detour around a wall', () => {
      const input = grid(0, 2, [1])
      const result = algorithm(input)
      expect(result.shortestPath).toEqual([0, 15, 16, 17, 2])
      expect(result.pathLength).toBe(4)
      checkResult(input, result)
    })

    it('detects a fully blocked destination', () => {
      const input = grid(0, 82, [67, 83, 97, 81])
      const result = algorithm(input)
      expect(result.found).toBe(false)
      checkResult(input, result)
    })

    it('expands only the start when isolated', () => {
      expect(algorithm(grid(0, 2, [1, COLUMNS]))).toEqual({
        visitedOrder: [0], shortestPath: [], pathLength: null, found: false,
      })
    })

    it('handles identical valid endpoints with one expansion and zero movements', () => {
      expect(algorithm(grid(0, 0))).toEqual({
        visitedOrder: [0], shortestPath: [0], pathLength: 0, found: true,
      })
    })

    it('does not move diagonally, even when orthogonal exits are blocked', () => {
      const input = grid(0, COLUMNS + 1)
      const result = algorithm(input)
      expect(result.pathLength).toBe(2)
      checkResult(input, result)
      expect(algorithm(grid(0, COLUMNS + 1, [1, COLUMNS])).found).toBe(false)
    })

    it('does not wrap the right edge to the next row', () => {
      const input = grid(COLUMNS - 1, COLUMNS)
      const result = algorithm(input)
      expect(result.pathLength).toBe(COLUMNS)
      checkResult(input, result)
    })

    it('handles both extreme corners in both directions', () => {
      for (const [start, end] of [[0, CELL_COUNT - 1], [CELL_COUNT - 1, 0]] as const) {
        const input = grid(start, end)
        const result = algorithm(input)
        expect(result.pathLength).toBe(COLUMNS + ROWS - 2)
        checkResult(input, result)
      }
    })

    it('detects a separating wall spanning an entire row', () => {
      const input = grid(0, CELL_COUNT - 1, Array.from({ length: COLUMNS }, (_, column) => 5 * COLUMNS + column))
      const result = algorithm(input)
      expect(result.found).toBe(false)
      expect(result.visitedOrder).toHaveLength(5 * COLUMNS)
      checkResult(input, result)
    })

    it('is deterministic across repeated runs and wall insertion orders', () => {
      const input = grid(0, 4, [1, 17, 18, 33])
      const expected = algorithm(input)
      for (let run = 0; run < 5; run++) expect(algorithm(input)).toEqual(expected)
      expect(algorithm(grid(0, 4, [...input.walls].reverse()))).toEqual(expected)
    })

    it('does not mutate inputs or attempt to call wall mutators', () => {
      const walls = new Set([1, 17, 18])
      const before = [...walls]
      const input = Object.freeze({ start: 0, end: 4, walls })
      const rejectMutation = () => { throw new Error('Input walls mutated') }
      Object.defineProperties(walls, {
        add: { value: rejectMutation }, delete: { value: rejectMutation }, clear: { value: rejectMutation },
      })
      expect(algorithm(input).found).toBe(true)
      expect([...walls]).toEqual(before)
      expect(input).toEqual({ start: 0, end: 4, walls })
    })

    it('returns independent result arrays on every call', () => {
      const input = grid()
      const first = algorithm(input)
      const second = algorithm(input)
      first.visitedOrder.length = 0
      first.shortestPath.length = 0
      expect(second).toEqual(algorithm(input))
      expect(second.pathLength).toBe(2)
    })

    it.each(invalidInputs)('throws RangeError for $label', ({ input }) => {
      expect(() => algorithm(input as PathfindingInput)).toThrow(RangeError)
    })
  })
}

describe('priority ordering and optimality', () => {
  it('uses up, right, down, left discovery order for Dijkstra ties', () => {
    expect(dijkstra(grid(16, 32)).visitedOrder.slice(0, 5)).toEqual([16, 1, 17, 31, 15])
  })

  it('uses Manhattan priority and discovery order for A* ties', () => {
    expect(astar(grid(16, 32)).visitedOrder).toEqual([16, 17, 31, 32])
  })

  it.each(Array.from({ length: 48 }, (_, index) => index + 1))('matches an independent BFS oracle on seeded grid %i', (initialSeed) => {
    let seed = initialSeed
    const next = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed
    }
    const start = next() % CELL_COUNT
    const end = next() % CELL_COUNT
    const walls = Array.from({ length: CELL_COUNT }, (_, cell) => cell)
      .filter((cell) => next() / 0x100000000 < 0.3 && cell !== start && cell !== end)
    const input = grid(start, end, walls)
    const expectedLength = breadthFirstDistance(input)
    const a = astar(input)
    const d = dijkstra(input)
    expect(a.pathLength).toBe(expectedLength)
    expect(d.pathLength).toBe(expectedLength)
    expect(a.found).toBe(expectedLength !== null)
    expect(d.found).toBe(expectedLength !== null)
    checkResult(input, a)
    checkResult(input, d)
  })
})
