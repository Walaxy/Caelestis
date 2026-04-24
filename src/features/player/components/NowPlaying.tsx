import type { CSSProperties } from 'react'
import type { LocalTrack } from '../../library/types'
import './NowPlaying.css'

type Props = {
  currentTrack: LocalTrack | null
  errorMessage: string | null
  isPlaying: boolean
}

const coverBarCount = 16

function createSeed(value: string) {
  return Array.from(value).reduce((seed, character) => seed + character.charCodeAt(0), 0)
}

export function NowPlaying({
  currentTrack,
  errorMessage,
  isPlaying,
}: Props) {
  const seed = createSeed(currentTrack?.fileName ?? 'caelestis')
  const coverHue = (seed * 13) % 360
  const coverStyle = {
    '--cover-hue': `${coverHue}deg`,
  } as CSSProperties
  const coverLabel = currentTrack
    ? `${currentTrack.title} 的生成封面`
    : '未载入音频的生成封面占位'

  return (
    <section className="now-playing" aria-labelledby="now-playing-title">
      <div
        className={[
          'now-playing__cover',
          currentTrack ? 'now-playing__cover--ready' : 'now-playing__cover--empty',
          isPlaying ? 'now-playing__cover--active' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="img"
        aria-label={coverLabel}
        style={coverStyle}
      >
        <div className="now-playing__cover-grid" aria-hidden="true" />
        <div className="now-playing__cover-bars" aria-hidden="true">
          {Array.from({ length: coverBarCount }).map((_, index) => {
            const barLevel = 28 + ((seed + index * 19) % 64)
            const barStyle = {
              '--bar-level': `${barLevel}%`,
              '--bar-delay': `${index * 72}ms`,
            } as CSSProperties

            return <span key={index} style={barStyle} />
          })}
        </div>
      </div>

      <div className="now-playing__copy">
        <h2 id="now-playing-title">{currentTrack?.title ?? '等待一段声音'}</h2>

        {errorMessage ? (
          <p className="now-playing__error" role="status">
            {errorMessage}
          </p>
        ) : null}
      </div>
    </section>
  )
}
