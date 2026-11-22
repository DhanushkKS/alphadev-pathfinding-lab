import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPlaybackController, SPEED_DELAY } from './controller'
import type { PathfindingResult } from '../algorithms'

const result: PathfindingResult = {
  visitedOrder: [0, 1, 15, 2], shortestPath: [0, 1, 2], pathLength: 2, found: true,
}

describe('playback', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('reveals visited nodes before the path and completes with actual results', () => {
    const player = createPlaybackController()
    player.start(result)
    vi.advanceTimersByTime(SPEED_DELAY.normal * 4)
    expect(player.getSnapshot()).toMatchObject({ status: 'running', visited: result.visitedOrder, path: [] })
    vi.runAllTimers()
    expect(player.getSnapshot()).toMatchObject({ status: 'completed', path: result.shortestPath, result })
    expect(vi.getTimerCount()).toBe(0)
  })

  it('pauses without advancing and resumes from the same position', () => {
    const player = createPlaybackController()
    player.start(result)
    vi.advanceTimersByTime(SPEED_DELAY.normal)
    player.pause()
    const paused = player.getSnapshot()
    vi.advanceTimersByTime(10000)
    expect(player.getSnapshot()).toBe(paused)
    player.resume()
    vi.advanceTimersByTime(SPEED_DELAY.normal)
    expect(player.getSnapshot().visited).toEqual([0, 1])
    vi.runAllTimers()
    expect(player.getSnapshot().status).toBe('completed')
  })

  it('cancels active or paused runs and prevents stale frames after restart', () => {
    const player = createPlaybackController()
    for (const pause of [false, true]) {
      player.start(result)
      vi.advanceTimersByTime(SPEED_DELAY.normal)
      if (pause) player.pause()
      player.cancel()
      const cancelled = player.getSnapshot()
      vi.runAllTimers()
      expect(player.getSnapshot()).toBe(cancelled)
      expect(cancelled).toMatchObject({ status: 'idle', visited: [], path: [], result: null })
    }
    player.start(result)
    player.start({ visitedOrder: [9], shortestPath: [9], pathLength: 0, found: true })
    vi.runAllTimers()
    expect(player.getSnapshot()).toMatchObject({ status: 'completed', visited: [9], path: [9] })
  })

  it('updates speed during playback and finishes unreachable runs', () => {
    const player = createPlaybackController()
    player.start({ visitedOrder: [0, 15], shortestPath: [], pathLength: null, found: false })
    player.setSpeed('fast')
    vi.advanceTimersByTime(SPEED_DELAY.fast)
    expect(player.getSnapshot().visited).toEqual([0])
    vi.runAllTimers()
    expect(player.getSnapshot()).toMatchObject({ status: 'unreachable', path: [], result: { pathLength: null } })
  })

  it('shows final results immediately for reduced motion without scheduling timers', () => {
    const player = createPlaybackController()
    player.start(result, true)
    expect(player.getSnapshot()).toMatchObject({ status: 'completed', visited: result.visitedOrder, path: result.shortestPath })
    expect(vi.getTimerCount()).toBe(0)
  })

  it('does not schedule a timer after a subscriber cancels start or resume', () => {
    for (const resume of [false, true]) {
      const player = createPlaybackController()
      if (resume) {
        player.start(result)
        player.pause()
      }
      const unsubscribe = player.subscribe(() => {
        if (player.getSnapshot().status === 'running') player.cancel()
      })
      if (resume) player.resume()
      else player.start(result)
      expect(player.getSnapshot().status).toBe('idle')
      expect(vi.getTimerCount()).toBe(0)
      unsubscribe()
    }
  })

  it('retains only one timer if a subscriber restarts during notification', () => {
    const player = createPlaybackController()
    let restarted = false
    const unsubscribe = player.subscribe(() => {
      if (!restarted && player.getSnapshot().status === 'running') {
        restarted = true
        player.start({ visitedOrder: [9], shortestPath: [9], pathLength: 0, found: true })
      }
    })
    player.start(result)
    expect(vi.getTimerCount()).toBe(1)
    vi.runAllTimers()
    expect(player.getSnapshot()).toMatchObject({ status: 'completed', visited: [9], path: [9] })
    expect(vi.getTimerCount()).toBe(0)
    unsubscribe()
  })
})
