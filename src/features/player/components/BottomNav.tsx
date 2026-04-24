import { ListMusic, Repeat, Repeat1, Shuffle, type LucideIcon } from 'lucide-react'
import type { PlaybackMode, PlayerTabId } from '../types'
import './BottomNav.css'

type TabItem = {
  icon: LucideIcon
  id: PlayerTabId
  label: string
}

type Props = {
  activeTab: PlayerTabId
  onCyclePlaybackMode: () => void
  onSelectTab: (tabId: PlayerTabId) => void
  playbackMode: PlaybackMode
  tabs: TabItem[]
}

function resolvePlaybackModeConfig(playbackMode: PlaybackMode) {
  switch (playbackMode) {
    case 'repeat-one':
      return {
        icon: Repeat1,
        label: '单曲循环',
      }
    case 'shuffle':
      return {
        icon: Shuffle,
        label: '随机播放',
      }
    default:
      return {
        icon: Repeat,
        label: '顺序播放',
      }
  }
}

export function BottomNav({ activeTab, onCyclePlaybackMode, onSelectTab, playbackMode, tabs }: Props) {
  const playbackModeConfig = resolvePlaybackModeConfig(playbackMode)
  const PlaybackModeIcon = playbackModeConfig.icon

  return (
    <nav className="bottom-nav" aria-label="播放器功能导航">
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = tab.id === activeTab

        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={isActive}
            className={['bottom-nav__item', isActive ? 'bottom-nav__item--active' : '']
              .filter(Boolean)
              .join(' ')}
            onClick={() => onSelectTab(tab.id)}
          >
            <Icon size={21} strokeWidth={1.8} />
            <span className="bottom-nav__label">{tab.label}</span>
          </button>
        )
      })}

      <button
        type="button"
        aria-label={`切换播放模式，当前为${playbackModeConfig.label}`}
        className="bottom-nav__item bottom-nav__item--mode"
        onClick={onCyclePlaybackMode}
        title={playbackModeConfig.label}
      >
        <span className="bottom-nav__mode-icon">
          <ListMusic size={20} strokeWidth={1.9} />
          <PlaybackModeIcon size={16} strokeWidth={1.9} />
        </span>
        <span className="bottom-nav__label">{playbackModeConfig.label}</span>
      </button>
    </nav>
  )
}
