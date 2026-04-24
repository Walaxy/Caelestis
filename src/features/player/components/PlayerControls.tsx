import { Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward } from 'lucide-react'
import { IconButton } from '../../../components/IconButton/IconButton'
import './PlayerControls.css'

type Props = {
  canGoToNext: boolean
  canGoToPrevious: boolean
  disabled: boolean
  isPlaying: boolean
  onForwardThirtySeconds: () => void
  onRewindFiveSeconds: () => void
  onSkipToNext: () => void
  onSkipToPrevious: () => void
  onTogglePlayback: () => void
}

export function PlayerControls({
  canGoToNext,
  canGoToPrevious,
  disabled,
  isPlaying,
  onForwardThirtySeconds,
  onRewindFiveSeconds,
  onSkipToNext,
  onSkipToPrevious,
  onTogglePlayback,
}: Props) {
  return (
    <section className="player-controls">
      <IconButton
        disabled={disabled || !canGoToPrevious}
        label="上一首"
        onClick={onSkipToPrevious}
        size="md"
        tone="ghost"
      >
        <SkipBack size={34} strokeWidth={1.7} />
      </IconButton>

      <IconButton
        disabled={disabled}
        label="后退 5 秒"
        onClick={onRewindFiveSeconds}
        size="md"
        tone="ghost"
      >
        <span className="step-icon">
          <RotateCcw size={34} strokeWidth={1.7} />
          <span className="step-icon__badge">5</span>
        </span>
      </IconButton>

      <IconButton
        disabled={disabled}
        label={isPlaying ? '暂停' : '播放'}
        onClick={onTogglePlayback}
        size="lg"
        tone="primary"
      >
        {isPlaying ? <Pause size={36} strokeWidth={2} /> : <Play size={36} fill="currentColor" />}
      </IconButton>

      <IconButton
        disabled={disabled}
        label="前进 30 秒"
        onClick={onForwardThirtySeconds}
        size="md"
        tone="ghost"
      >
        <span className="step-icon">
          <RotateCw size={34} strokeWidth={1.7} />
          <span className="step-icon__badge">30</span>
        </span>
      </IconButton>

      <IconButton
        disabled={disabled || !canGoToNext}
        label="下一首"
        onClick={onSkipToNext}
        size="md"
        tone="ghost"
      >
        <SkipForward size={34} strokeWidth={1.7} />
      </IconButton>
    </section>
  )
}
