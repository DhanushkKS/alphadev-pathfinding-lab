import { STATUS_LABEL } from '../playback/constants'
import type { PlaybackStatus, Speed } from '../playback/types'
import { Icon } from './Icon'

interface PlaybackControlsProps {
  status: PlaybackStatus
  speed: Speed
  error: string | null
  run: () => void
  pause: () => void
  resume: () => void
  reset: () => void
  resetVisualization: () => void
  setSpeed: (speed: Speed) => void
}

function playbackMessage(status: PlaybackStatus, error: string | null): string {
  if (error !== null) return error
  if (status === 'idle') return 'Ready. Grid or algorithm edits clear the visualization.'
  if (status === 'unreachable') return 'No path found. Try opening a route through the walls.'
  return STATUS_LABEL[status]
}

export function PlaybackControls({
  status, speed, error, run, pause, resume, reset, resetVisualization, setSpeed,
}: PlaybackControlsProps) {
  const paused = status === 'paused'
  const active = status === 'running' || paused

  return (
    <section className="control-section playback-section" aria-describedby="playback-note">
      <div className="section-title">
        <h2><span className="section-number">03</span> Run the search</h2>
        <span className="small-tag">LIVE</span>
      </div>
      <label className="speed-label" htmlFor="speed">Playback speed</label>
      <select id="speed" className="speed-select" value={speed} onChange={(event) => {
        const value = event.target.value
        if (value === 'slow' || value === 'normal' || value === 'fast') setSpeed(value)
      }}>
        <option value="slow">Slow</option>
        <option value="normal">Normal</option>
        <option value="fast">Fast</option>
      </select>
      <button type="button" className="run-button" onClick={run} disabled={active}>
        <Icon name="play" />Run algorithm
      </button>
      <div className="transport">
        <button type="button" onClick={paused ? resume : pause} disabled={!active}>
          <Icon name={paused ? 'play' : 'pause'} />{paused ? 'Resume' : 'Pause'}
        </button>
        <button type="button" className="reset-button" onClick={reset} title="Clear walls and restore start and destination">
          <Icon name="reset" />Reset grid
        </button>
        <button type="button" className="reset-button visualization-reset" onClick={resetVisualization} disabled={status === 'idle'}>
          <Icon name="reset" />Reset visualization
        </button>
      </div>
      <p id="playback-note" className="fine-print" role="status">{playbackMessage(status, error)}</p>
    </section>
  )
}
