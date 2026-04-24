import { useEffect, useRef, useState } from 'react'
import { LazyStore } from '@tauri-apps/plugin-store'
import type { LocalTrack } from '../../library/types'
import type { PersistedPlayerSession, PlaybackMode, RestoredPlayerSession } from '../types'

const STORE_PATH = 'player-session.json'
const STORE_KEY = 'session'
const SAVE_DELAY_MS = 400

type PersistedPlayerSessionV1 = {
  schemaVersion: 1
  tracks: Array<{ sourcePath: string }>
  activeTrackSourcePath: string | null
  currentTimeSeconds: number
  volume: number
  isMuted: boolean
}

type UsePersistentPlayerSessionArgs = {
  activeTrackId: string | null
  currentTimeSeconds: number
  enabled: boolean
  importTauriFilePaths: (filePaths: string[]) => LocalTrack[]
  isMuted: boolean
  playbackMode: PlaybackMode
  queueTrackIds: string[]
  restorePlayerSession: (session: RestoredPlayerSession) => void
  tracks: LocalTrack[]
  volume: number
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function isTrackReferenceList(value: unknown) {
  return (
    Array.isArray(value) &&
    value.every(
      (track) =>
        !!track &&
        typeof track === 'object' &&
        typeof (track as { sourcePath?: unknown }).sourcePath === 'string',
    )
  )
}

function isPersistedPlayerSessionV1(value: unknown): value is PersistedPlayerSessionV1 {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Partial<PersistedPlayerSessionV1>

  return (
    candidate.schemaVersion === 1 &&
    isTrackReferenceList(candidate.tracks) &&
    (candidate.activeTrackSourcePath === null || typeof candidate.activeTrackSourcePath === 'string') &&
    typeof candidate.currentTimeSeconds === 'number' &&
    Number.isFinite(candidate.currentTimeSeconds) &&
    typeof candidate.volume === 'number' &&
    Number.isFinite(candidate.volume) &&
    typeof candidate.isMuted === 'boolean'
  )
}

function isPersistedPlayerSessionV2(value: unknown): value is PersistedPlayerSession {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Partial<PersistedPlayerSession>

  return (
    candidate.schemaVersion === 2 &&
    isTrackReferenceList(candidate.tracks) &&
    Array.isArray(candidate.playlistSourcePaths) &&
    candidate.playlistSourcePaths.every((sourcePath) => typeof sourcePath === 'string') &&
    (candidate.activeTrackSourcePath === null || typeof candidate.activeTrackSourcePath === 'string') &&
    typeof candidate.currentTimeSeconds === 'number' &&
    Number.isFinite(candidate.currentTimeSeconds) &&
    (candidate.playbackMode === 'sequential' ||
      candidate.playbackMode === 'repeat-one' ||
      candidate.playbackMode === 'shuffle') &&
    typeof candidate.volume === 'number' &&
    Number.isFinite(candidate.volume) &&
    typeof candidate.isMuted === 'boolean'
  )
}

function normalizeTrackPaths(filePaths: string[]) {
  return Array.from(new Set(filePaths.map((filePath) => filePath.trim()).filter(Boolean)))
}

export function usePersistentPlayerSession({
  activeTrackId,
  currentTimeSeconds,
  enabled,
  importTauriFilePaths,
  isMuted,
  playbackMode,
  queueTrackIds,
  restorePlayerSession,
  tracks,
  volume,
}: UsePersistentPlayerSessionArgs) {
  const storeRef = useRef<LazyStore | null>(null)
  const saveTimeoutRef = useRef<number | null>(null)
  const hasHydratedRef = useRef(false)
  const importTauriFilePathsRef = useRef(importTauriFilePaths)
  const restorePlayerSessionRef = useRef(restorePlayerSession)
  const [hasHydrated, setHasHydrated] = useState(false)
  const [persistenceError, setPersistenceError] = useState<string | null>(null)

  useEffect(() => {
    importTauriFilePathsRef.current = importTauriFilePaths
  }, [importTauriFilePaths])

  useEffect(() => {
    restorePlayerSessionRef.current = restorePlayerSession
  }, [restorePlayerSession])

  useEffect(() => {
    let cancelled = false

    async function restoreFromDisk() {
      if (!enabled) {
        hasHydratedRef.current = true
        setHasHydrated(true)
        return
      }

      try {
        const store = new LazyStore(STORE_PATH)
        storeRef.current = store

        const rawSession = await store.get<unknown>(STORE_KEY)

        if (cancelled || (!isPersistedPlayerSessionV1(rawSession) && !isPersistedPlayerSessionV2(rawSession))) {
          return
        }

        const restoredPaths = normalizeTrackPaths(
          rawSession.tracks.map((trackReference) => trackReference.sourcePath),
        )
        const restoredTracks = importTauriFilePathsRef.current(restoredPaths)
        const restoredActiveTrack = rawSession.activeTrackSourcePath
          ? restoredTracks.find((track) => track.sourcePath === rawSession.activeTrackSourcePath) ?? null
          : null
        const playlistTrackIds = isPersistedPlayerSessionV2(rawSession)
          ? normalizeTrackPaths(rawSession.playlistSourcePaths)
              .map(
                (sourcePath) =>
                  restoredTracks.find((track) => track.sourcePath === sourcePath)?.id ?? null,
              )
              .filter((trackId): trackId is string => typeof trackId === 'string')
          : []

        restorePlayerSessionRef.current({
          activeTrackId: restoredActiveTrack?.id ?? null,
          playlistTrackIds,
          currentTimeSeconds: rawSession.currentTimeSeconds,
          playbackMode: isPersistedPlayerSessionV2(rawSession) ? rawSession.playbackMode : 'sequential',
          volume: clamp(rawSession.volume, 0, 1),
          isMuted: rawSession.isMuted,
        })
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to restore player session from store.', error)
          setPersistenceError('播放器数据恢复失败，后续仍可正常使用。')
        }
      } finally {
        if (!cancelled) {
          hasHydratedRef.current = true
          setHasHydrated(true)
        }
      }
    }

    void restoreFromDisk()

    return () => {
      cancelled = true

      if (saveTimeoutRef.current !== null) {
        window.clearTimeout(saveTimeoutRef.current)
        saveTimeoutRef.current = null
      }

      const store = storeRef.current
      storeRef.current = null

      if (store) {
        void store.close()
      }
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled || !hasHydratedRef.current || !storeRef.current) {
      return
    }

    const persistedTracks = normalizeTrackPaths(
      tracks
        .filter((track) => track.source === 'tauri-path' && typeof track.sourcePath === 'string')
        .map((track) => track.sourcePath as string),
    ).map((sourcePath) => ({ sourcePath }))

    const activeTrackSourcePath =
      tracks.find((track) => track.id === activeTrackId)?.sourcePath ?? null

    const playlistSourcePaths = normalizeTrackPaths(
      queueTrackIds
        .map(
          (trackId) =>
            tracks.find((track) => track.id === trackId && track.sourcePath)?.sourcePath ?? null,
        )
        .filter((sourcePath): sourcePath is string => typeof sourcePath === 'string'),
    )

    const nextSession: PersistedPlayerSession = {
      schemaVersion: 2,
      tracks: persistedTracks,
      activeTrackSourcePath,
      playlistSourcePaths,
      currentTimeSeconds: Math.max(0, Math.floor(currentTimeSeconds)),
      playbackMode,
      volume: clamp(volume, 0, 1),
      isMuted,
    }

    if (saveTimeoutRef.current !== null) {
      window.clearTimeout(saveTimeoutRef.current)
    }

    saveTimeoutRef.current = window.setTimeout(() => {
      void storeRef.current
        ?.set(STORE_KEY, nextSession)
        .catch((error) => {
          console.error('Failed to persist player session to store.', error)
          setPersistenceError('播放器数据保存失败，升级时可能无法保留当前状态。')
        })
    }, SAVE_DELAY_MS)

    return () => {
      if (saveTimeoutRef.current !== null) {
        window.clearTimeout(saveTimeoutRef.current)
        saveTimeoutRef.current = null
      }
    }
  }, [activeTrackId, currentTimeSeconds, enabled, isMuted, playbackMode, queueTrackIds, tracks, volume])

  return {
    hasHydrated,
    persistenceError,
  }
}
