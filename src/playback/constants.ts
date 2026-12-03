import type { PlaybackStatus, Speed } from './types'

export const SPEED_DELAY: Readonly<Record<Speed, number>> = { slow: 75, normal: 25, fast: 6 }
export const STATUS_LABEL: Readonly<Record<PlaybackStatus, string>> = {
  idle: 'Ready', running: 'Running', paused: 'Paused', completed: 'Path found',
  unreachable: 'No path', error: 'Invalid grid',
}
