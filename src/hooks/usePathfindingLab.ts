import { useCallback, useReducer, useState } from 'react'
import { astar, dijkstra } from '../algorithms'
import type { AlgorithmId } from '../algorithms/types'
import { createGrid, gridReducer } from '../grid/model'
import type { GridAction, Tool } from '../grid/types'
import { prefersReducedMotion, usePlayback } from './usePlayback'

export function usePathfindingLab() {
  const [grid, dispatch] = useReducer(gridReducer, undefined, createGrid)
  const [tool, setTool] = useState<Tool>('wall')
  const [algorithm, setAlgorithm] = useState<AlgorithmId>('astar')
  const { player, playback } = usePlayback()

  const editGrid = useCallback((action: GridAction) => {
    player.cancel()
    dispatch(action)
  }, [player])

  function changeAlgorithm(value: AlgorithmId) {
    player.cancel()
    setAlgorithm(value)
  }

  function run() {
    try {
      const result = algorithm === 'astar' ? astar(grid) : dijkstra(grid)
      player.start(result, prefersReducedMotion())
    } catch (error) {
      player.fail(error instanceof Error ? error.message : 'Unable to search this grid.')
    }
  }

  return { grid, tool, setTool, algorithm, changeAlgorithm, editGrid, run, player, playback }
}
