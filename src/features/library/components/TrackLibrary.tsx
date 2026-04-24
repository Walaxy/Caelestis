import { useEffect, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent } from 'react'
import { Headphones, type LucideIcon } from 'lucide-react'
import type { LocalTrack } from '../types'
import { formatDuration } from '../../player/utils/formatDuration'
import './TrackLibrary.css'

type TrackLibraryAction = {
  disabled?: boolean
  icon: LucideIcon
  label: string
  onClick: () => void
  tone?: 'default' | 'danger'
}

type TrackMenuAction = {
  disabled?: boolean
  key: string
  label: string
  onSelect: () => void
  tone?: 'default' | 'danger'
}

type Props = {
  activeTrackId: string | null
  description: string
  emptyAction?: {
    label: string
    onClick: () => void
  }
  emptyBody: string
  emptyTitle: string
  getTrackMenuActions?: (track: LocalTrack, index: number) => TrackMenuAction[]
  headerActions?: TrackLibraryAction[]
  onSelectTrack: (trackId: string) => void
  title: string
  tracks: LocalTrack[]
}

type MenuState = {
  trackId: string
  x: number
  y: number
}

function resolveMenuPosition(clientX: number, clientY: number, actionsCount: number) {
  const estimatedMenuWidth = 220
  const estimatedMenuHeight = actionsCount * 42 + 18

  return {
    x: Math.max(12, Math.min(clientX, window.innerWidth - estimatedMenuWidth - 12)),
    y: Math.max(12, Math.min(clientY, window.innerHeight - estimatedMenuHeight - 12)),
  }
}

export function TrackLibrary({
  activeTrackId,
  description,
  emptyAction,
  emptyBody,
  emptyTitle,
  getTrackMenuActions,
  headerActions = [],
  onSelectTrack,
  title,
  tracks,
}: Props) {
  const [menuState, setMenuState] = useState<MenuState | null>(null)

  const menuTrackIndex = menuState ? tracks.findIndex((track) => track.id === menuState.trackId) : -1
  const menuTrack = menuTrackIndex >= 0 ? tracks[menuTrackIndex] : null
  const menuActions = menuTrack && getTrackMenuActions ? getTrackMenuActions(menuTrack, menuTrackIndex) : []

  useEffect(() => {
    if (!menuState) {
      return
    }

    function closeMenu() {
      setMenuState(null)
    }

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        closeMenu()
      }
    }

    window.addEventListener('click', closeMenu)
    window.addEventListener('resize', closeMenu)
    window.addEventListener('scroll', closeMenu, true)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('click', closeMenu)
      window.removeEventListener('resize', closeMenu)
      window.removeEventListener('scroll', closeMenu, true)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuState])

  function openTrackMenu(track: LocalTrack, index: number, clientX: number, clientY: number) {
    if (!getTrackMenuActions) {
      return
    }

    const nextActions = getTrackMenuActions(track, index)

    if (nextActions.length === 0) {
      return
    }

    const position = resolveMenuPosition(clientX, clientY, nextActions.length)
    setMenuState({
      trackId: track.id,
      x: position.x,
      y: position.y,
    })
  }

  function handleTrackContextMenu(event: MouseEvent<HTMLButtonElement>, track: LocalTrack, index: number) {
    event.preventDefault()
    openTrackMenu(track, index, event.clientX, event.clientY)
  }

  function handleTrackKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, track: LocalTrack, index: number) {
    if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) {
      return
    }

    event.preventDefault()
    const rect = event.currentTarget.getBoundingClientRect()
    openTrackMenu(track, index, rect.left + rect.width / 2, rect.bottom + 8)
  }

  return (
    <section className="track-library">
      <header className="track-library__header">
        <div>
          <p className="track-library__eyebrow">{title}</p>
          <h3>{description}</h3>
        </div>

        {headerActions.length > 0 ? (
          <div className="track-library__actions">
            {headerActions.map((action) => {
              const Icon = action.icon

              return (
                <button
                  key={action.label}
                  type="button"
                  className={[
                    'track-library__action',
                    action.tone === 'danger' ? 'track-library__action--danger' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={action.disabled}
                  onClick={action.onClick}
                >
                  <Icon size={16} />
                  {action.label}
                </button>
              )
            })}
          </div>
        ) : null}
      </header>

      {tracks.length === 0 ? (
        <div className="track-library__empty">
          <Headphones size={28} />
          <strong>{emptyTitle}</strong>
          <p>{emptyBody}</p>
          {emptyAction ? (
            <button
              type="button"
              className="track-library__empty-button"
              onClick={emptyAction.onClick}
            >
              {emptyAction.label}
            </button>
          ) : null}
        </div>
      ) : (
        <div className="track-library__list" role="list">
          {tracks.map((track, index) => {
            const isActive = track.id === activeTrackId

            return (
              <button
                key={track.id}
                type="button"
                className={['track-item', isActive ? 'track-item--active' : ''].filter(Boolean).join(' ')}
                onClick={() => onSelectTrack(track.id)}
                onContextMenu={(event) => handleTrackContextMenu(event, track, index)}
                onKeyDown={(event) => handleTrackKeyDown(event, track, index)}
              >
                <span className="track-item__index">{String(index + 1).padStart(2, '0')}</span>
                <span className="track-item__content">
                  <span className="track-item__title">{track.title}</span>
                  <span className="track-item__meta">
                    <span className="track-item__meta-pill">
                      {formatDuration(track.durationSeconds ?? Number.NaN)}
                    </span>
                    <span className="track-item__meta-pill">{track.formatLabel}</span>
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      )}

      {menuState && menuTrack && menuActions.length > 0 ? (
        <div
          className="track-library__menu"
          role="menu"
          style={{ left: menuState.x, top: menuState.y }}
          onClick={(event) => event.stopPropagation()}
        >
          {menuActions.map((action) => (
            <button
              key={action.key}
              type="button"
              role="menuitem"
              className={[
                'track-library__menu-item',
                action.tone === 'danger' ? 'track-library__menu-item--danger' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={action.disabled}
              onClick={() => {
                setMenuState(null)
                action.onSelect()
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  )
}
