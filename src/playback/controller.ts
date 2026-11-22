import type { PathfindingResult } from '../algorithms'

export type Speed = 'slow' | 'normal' | 'fast'
export type PlaybackStatus = 'idle' | 'running' | 'paused' | 'completed' | 'unreachable' | 'error'
export interface PlaybackSnapshot {
  status: PlaybackStatus
  visited: readonly number[]
  path: readonly number[]
  result: PathfindingResult | null
  error: string | null
  speed: Speed
}

export const SPEED_DELAY: Record<Speed, number> = { slow: 75, normal: 25, fast: 6 }
export const STATUS_LABEL: Record<PlaybackStatus, string> = {
  idle: 'Ready', running: 'Running', paused: 'Paused', completed: 'Path found',
  unreachable: 'No path', error: 'Invalid grid',
}

/** Timer-only playback; algorithm computation and React stay outside this module. */
export function createPlaybackController() {
  let snapshot: PlaybackSnapshot = {
    status: 'idle', visited: [], path: [], result: null, error: null, speed: 'normal',
  }
  const listeners = new Set<() => void>()
  let timer: ReturnType<typeof setTimeout> | undefined
  let generation = 0

  function publish(update: Partial<PlaybackSnapshot>) {
    snapshot = { ...snapshot, ...update }
    listeners.forEach((listener) => listener())
  }

  function stopTimer() {
    generation++
    clearTimeout(timer)
    timer = undefined
  }

  function finish() {
    const result = snapshot.result
    if (!result) return
    stopTimer()
    publish({
      visited: [...result.visitedOrder], path: [...result.shortestPath],
      status: result.found ? 'completed' : 'unreachable',
    })
  }

  function schedule() {
    // Notifications can synchronously cancel, pause, or restart a run.
    if (snapshot.status !== 'running' || timer !== undefined) return
    const expectedGeneration = generation
    timer = setTimeout(() => {
      if (expectedGeneration !== generation || snapshot.status !== 'running') return
      timer = undefined
      const result = snapshot.result
      if (!result) return
      const nextVisited = result.visitedOrder[snapshot.visited.length]
      const nextPath = result.shortestPath[snapshot.path.length]
      const visited = nextVisited === undefined ? snapshot.visited : [...snapshot.visited, nextVisited]
      const path = nextVisited === undefined && nextPath !== undefined
        ? [...snapshot.path, nextPath] : snapshot.path
      if (visited.length === result.visitedOrder.length && path.length === result.shortestPath.length) {
        finish()
      } else {
        publish({ visited, path })
        // A subscriber may cancel or pause while receiving an update.
        if (expectedGeneration === generation && snapshot.status === 'running') schedule()
      }
    }, SPEED_DELAY[snapshot.speed])
  }

  function cancel() {
    stopTimer()
    publish({ status: 'idle', visited: [], path: [], result: null, error: null })
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    start(result: PathfindingResult, reducedMotion = false) {
      stopTimer()
      publish({ status: 'running', visited: [], path: [], result, error: null })
      if (reducedMotion) finish()
      else schedule()
    },
    pause() {
      if (snapshot.status !== 'running') return
      stopTimer()
      publish({ status: 'paused' })
    },
    resume() {
      if (snapshot.status !== 'paused') return
      publish({ status: 'running' })
      schedule()
    },
    setSpeed(speed: Speed) {
      stopTimer()
      publish({ speed })
      if (snapshot.status === 'running') schedule()
    },
    fail(message: string) {
      cancel()
      publish({ status: 'error', error: message })
    },
    finish,
    cancel,
  }
}
