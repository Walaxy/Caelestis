import { Volume2, VolumeX } from 'lucide-react'
import { IconButton } from '../../../components/IconButton/IconButton'
import { RangeSlider } from '../../../components/RangeSlider/RangeSlider'
import './VolumeControl.css'

type Props = {
  disabled: boolean
  isMuted: boolean
  onToggleMute: () => void
  onVolumeChange: (nextVolume: number) => void
  volume: number
}

export function VolumeControl({
  disabled,
  isMuted,
  onToggleMute,
  onVolumeChange,
  volume,
}: Props) {
  const showMuted = isMuted || volume === 0

  return (
    <section className="volume-control">
      <IconButton
        disabled={disabled}
        label={showMuted ? '恢复音量' : '静音'}
        onClick={onToggleMute}
        size="sm"
        tone="ghost"
      >
        {showMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
      </IconButton>

      <RangeSlider
        disabled={disabled}
        label="音量"
        max={1}
        onChange={onVolumeChange}
        step={0.01}
        value={showMuted ? 0 : volume}
      />

      <span className="volume-control__value">{Math.round((showMuted ? 0 : volume) * 100)}%</span>
    </section>
  )
}
