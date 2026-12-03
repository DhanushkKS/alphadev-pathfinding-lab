import type { PathfindingResult } from '../algorithms/types'

export type Speed = 'slow' | 'normal' | 'fast'
export type PlaybackStatus = 'idle' | 'running' | 'paused' | 'completed' | 'unreachable' | 'error'

export interface PlaybackSnapshot {
  readonly status: PlaybackStatus
  readonly visited: readonly number[]
  readonly path: readonly number[]
  readonly result: PathfindingResult | null
  readonly error: string | null
  readonly speed: Speed
}
