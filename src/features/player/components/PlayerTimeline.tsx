import { RangeSlider } from '../../../components/RangeSlider/RangeSlider'
import { formatDuration } from '../utils/formatDuration'
import './PlayerTimeline.css'

type Props = {
  currentTimeSeconds: number
  disabled?: boolean
  durationSeconds: number
  onSeek: (nextTimeSeconds: number) => void
}

export function PlayerTimeline({
  currentTimeSeconds,
  disabled = false,
  durationSeconds,
  onSeek,
}: Props) {
  return (
    <section className="player-timeline">
      <RangeSlider
        disabled={disabled}
        label="播放进度"
        max={durationSeconds || 1}
        onChange={onSeek}
        step={0.1}
        value={currentTimeSeconds}
      />
      <div className="player-timeline__times">
        <span>{formatDuration(currentTimeSeconds)}</span>
        <span>{formatDuration(durationSeconds)}</span>
      </div>
    </section>
  )
}
