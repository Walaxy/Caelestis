import type { ChangeEvent } from 'react'
import { useRef, useState } from 'react'
import { isTauri } from '@tauri-apps/api/core'
import { open } from '@tauri-apps/plugin-dialog'
import { FolderOpen, Import, ListMusic, Trash2, Upload, type LucideIcon } from 'lucide-react'
import { TrackLibrary } from '../features/library/components/TrackLibrary'
import { useLocalTrackLibrary } from '../features/library/hooks/useLocalTrackLibrary'
import { BottomNav } from '../features/player/components/BottomNav'
import { NowPlaying } from '../features/player/components/NowPlaying'
import { PlayerControls } from '../features/player/components/PlayerControls'
import { PlayerTimeline } from '../features/player/components/PlayerTimeline'
import { VolumeControl } from '../features/player/components/VolumeControl'
import { useAudioPlayer } from '../features/player/hooks/useAudioPlayer'
import { usePersistentPlayerSession } from '../features/player/hooks/usePersistentPlayerSession'
import type { PlayerTabId } from '../features/player/types'
import './App.css'

const tabs = [
  { id: 'library', label: '本地文件库', icon: FolderOpen },
  { id: 'queue', label: '播放列表', icon: ListMusic },
] satisfies Array<{
  id: PlayerTabId
  label: string
  icon: LucideIcon
}>

export function App() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [activeTab, setActiveTab] = useState<PlayerTabId>('library')
  const runningInTauri = isTauri()

  const { clearTracks, importFiles, importTauriFilePaths, tracks } = useLocalTrackLibrary()
  const player = useAudioPlayer(tracks)

  usePersistentPlayerSession({
    enabled: runningInTauri,
    tracks,
    activeTrackId: player.activeTrackId,
    currentTimeSeconds: player.currentTimeSeconds,
    volume: player.volume,
    isMuted: player.isMuted,
    playbackMode: player.playbackMode,
    queueTrackIds: player.queueTracks.map((track) => track.id),
    importTauriFilePaths,
    restorePlayerSession: player.restoreSession,
  })

  const hasTracks = tracks.length > 0
  const currentTrack = player.currentTrack

  async function openImportDialog() {
    if (runningInTauri) {
      try {
        const selection = await open({
          title: '选择本地音频',
          multiple: true,
          filters: [
            {
              name: 'Audio',
              extensions: ['mp3', 'wav', 'm4a', 'ogg', 'flac'],
            },
          ],
        })

        const selectedPaths =
          typeof selection === 'string' ? [selection] : Array.isArray(selection) ? selection : []

        const importedTracks = importTauriFilePaths(selectedPaths)

        if (importedTracks.length > 0) {
          if (!player.currentTrack) {
            player.selectTrack(importedTracks[0].id)
          }

          setActiveTab('library')
        }
      } catch (error) {
        console.error('Failed to import audio files from Tauri dialog.', error)
      }

      return
    }

    fileInputRef.current?.click()
  }

  function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const importedTracks = importFiles(event.currentTarget.files)

    if (importedTracks.length > 0) {
      if (!player.currentTrack) {
        player.selectTrack(importedTracks[0].id)
      }

      setActiveTab('library')
    }

    event.currentTarget.value = ''
  }

  return (
    <main className="app-shell">
      <div className="app-layout">
        <section className="app-top">
          <header className="player-header">
            <div className="player-header__copy">
              <h1>Caelestis</h1>
            </div>

            <button
              type="button"
              aria-label={runningInTauri ? '导入本地音频' : '导入音频文件'}
              className="import-trigger"
              onClick={openImportDialog}
              title={runningInTauri ? '导入本地音频' : '导入音频文件'}
            >
              <Upload size={16} />
            </button>

            <input
              ref={fileInputRef}
              accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac"
              className="sr-only"
              multiple
              onChange={handleFileSelection}
              type="file"
            />
          </header>

          <NowPlaying
            currentTrack={currentTrack}
            errorMessage={player.errorMessage}
            isPlaying={player.isPlaying}
          />

          <PlayerTimeline
            currentTimeSeconds={player.currentTimeSeconds}
            disabled={!currentTrack}
            durationSeconds={player.durationSeconds}
            onSeek={player.seek}
          />

          <PlayerControls
            canGoToNext={player.canGoToNext}
            canGoToPrevious={player.canGoToPrevious}
            disabled={!hasTracks}
            isPlaying={player.isPlaying}
            onForwardThirtySeconds={player.forwardThirtySeconds}
            onRewindFiveSeconds={player.rewindFiveSeconds}
            onSkipToNext={player.skipToNext}
            onSkipToPrevious={player.skipToPrevious}
            onTogglePlayback={player.togglePlayback}
          />

          <VolumeControl
            disabled={!hasTracks}
            isMuted={player.isMuted}
            onToggleMute={player.toggleMute}
            onVolumeChange={player.updateVolume}
            volume={player.volume}
          />

          <BottomNav
            activeTab={activeTab}
            onCyclePlaybackMode={player.cyclePlaybackMode}
            onSelectTab={setActiveTab}
            playbackMode={player.playbackMode}
            tabs={tabs}
          />
        </section>

        <section className="app-panel">
          {activeTab === 'library' ? (
            <TrackLibrary
              activeTrackId={player.activeTrackId}
              description="右键音频条目可加入播放列表，左键可直接播放。"
              emptyAction={
                runningInTauri
                  ? {
                      label: '导入本地音频',
                      onClick: openImportDialog,
                    }
                  : {
                      label: '选择音频文件',
                      onClick: openImportDialog,
                    }
              }
              emptyBody={
                runningInTauri
                  ? '支持一次导入多个 MP3、WAV、M4A、OGG 或 FLAC 文件，桌面模式会优先调用原生文件选择器。'
                  : '支持一次导入多个 MP3、WAV、M4A、OGG 或 FLAC 文件。播放器会自动将第一首设为当前曲目。'
              }
              emptyTitle="你的本地文件库还没有内容"
              getTrackMenuActions={(track) => [
                {
                  key: 'play-now',
                  label: '立即播放',
                  onSelect: () => player.selectTrack(track.id, true),
                },
                player.isTrackQueued(track.id)
                  ? {
                      key: 'remove-from-playlist',
                      label: '从播放列表移除',
                      onSelect: () => player.removeTrackFromQueue(track.id),
                      tone: 'danger' as const,
                    }
                  : {
                      key: 'add-to-playlist',
                      label: '添加到播放列表',
                      onSelect: () => player.addTrackToQueue(track.id),
                    },
              ]}
              headerActions={[
                {
                  icon: Import,
                  label: '继续导入',
                  onClick: openImportDialog,
                },
                {
                  icon: Trash2,
                  label: '清空文件库',
                  disabled: tracks.length === 0,
                  onClick: () => {
                    player.resetPlayer()
                    clearTracks()
                    setActiveTab('library')
                  },
                  tone: 'danger',
                },
              ]}
              onSelectTrack={(trackId) => player.selectTrack(trackId, true)}
              title="本地文件库"
              tracks={tracks}
            />
          ) : null}

          {activeTab === 'queue' ? (
            <TrackLibrary
              activeTrackId={player.activeTrackId}
              description="右键音频条目可管理顺序、播放或移出当前播放列表。"
              emptyBody="从本地文件库中右键选择“添加到播放列表”，这里就会出现你准备连续播放的音频。"
              emptyTitle="播放列表还是空的"
              getTrackMenuActions={(track, index) => [
                {
                  key: 'play-now',
                  label: '立即播放',
                  onSelect: () => player.selectTrack(track.id, true),
                },
                {
                  key: 'move-up',
                  label: '上移',
                  disabled: index === 0,
                  onSelect: () => player.moveTrackInQueue(track.id, -1),
                },
                {
                  key: 'move-down',
                  label: '下移',
                  disabled: index === player.queueTracks.length - 1,
                  onSelect: () => player.moveTrackInQueue(track.id, 1),
                },
                {
                  key: 'remove-from-playlist',
                  label: '移出播放列表',
                  onSelect: () => player.removeTrackFromQueue(track.id),
                  tone: 'danger',
                },
              ]}
              headerActions={[
                {
                  icon: Trash2,
                  label: '清空播放列表',
                  disabled: player.queueTracks.length === 0,
                  onClick: player.clearQueue,
                  tone: 'danger',
                },
              ]}
              onSelectTrack={(trackId) => player.selectTrack(trackId, true)}
              title="播放列表"
              tracks={player.queueTracks}
            />
          ) : null}
        </section>
      </div>
    </main>
  )
}
