import { useEffect, useState, useSyncExternalStore } from 'react'
import { createPlaybackController } from '../playback/controller'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

export function usePlayback() {
  const [player] = useState(createPlaybackController)
  const playback = useSyncExternalStore(player.subscribe, player.getSnapshot)

  useEffect(() => {
    const preference = window.matchMedia(REDUCED_MOTION_QUERY)
    const onChange = () => {
      if (preference.matches) player.finish()
    }
    preference.addEventListener('change', onChange)
    return () => {
      preference.removeEventListener('change', onChange)
      player.cancel()
    }
  }, [player])

  return { player, playback }
}
