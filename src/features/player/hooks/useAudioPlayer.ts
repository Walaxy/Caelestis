import { useEffect, useRef, useState } from 'react'
import type { LocalTrack } from '../../library/types'
import type { PlaybackMode, RestoredPlayerSession } from '../types'

const playbackModeOrder: PlaybackMode[] = ['sequential', 'repeat-one', 'shuffle']

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function resolveNextPlaybackMode(currentMode: PlaybackMode) {
  const currentIndex = playbackModeOrder.indexOf(currentMode)
  return playbackModeOrder[(currentIndex + 1) % playbackModeOrder.length]
}

function resolveAudioErrorMessage(audio: HTMLAudioElement) {
  switch (audio.error?.code) {
    case MediaError.MEDIA_ERR_ABORTED:
      return '音频加载被中断了，请再试一次。'
    case MediaError.MEDIA_ERR_NETWORK:
      return '本地音频读取失败，请重新导入文件。'
    case MediaError.MEDIA_ERR_DECODE:
      return '这个音频文件无法解码，可能格式不兼容。'
    case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
      return '当前浏览器不支持播放这个音频文件。'
    default:
      return '音频播放出错了，请尝试重新导入。'
  }
}

export function useAudioPlayer(tracks: LocalTrack[]) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const tracksRef = useRef(tracks)
  const activeTrackIdRef = useRef<string | null>(null)
  const queueTrackIdsRef = useRef<string[]>([])
  const playbackModeRef = useRef<PlaybackMode>('sequential')
  const shouldAutoplayRef = useRef(false)
  const lastAudibleVolumeRef = useRef(0.58)
  const pendingRestoreTimeRef = useRef<number | null>(null)

  const [activeTrackId, setActiveTrackId] = useState<string | null>(null)
  const [currentTimeSeconds, setCurrentTimeSeconds] = useState(0)
  const [durationSeconds, setDurationSeconds] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.58)
  const [isMuted, setIsMuted] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [queueTrackIds, setQueueTrackIds] = useState<string[]>([])
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>('sequential')

  function resetTrackPlaybackState() {
    setCurrentTimeSeconds(0)
    setDurationSeconds(0)
    setErrorMessage(null)
  }

  function getTrackById(trackId: string | null) {
    if (!trackId) {
      return null
    }

    return tracksRef.current.find((track) => track.id === trackId) ?? null
  }

  function getQueueTracks() {
    return queueTrackIdsRef.current.reduce<LocalTrack[]>((resolvedTracks, trackId) => {
      const nextTrack = tracksRef.current.find((track) => track.id === trackId)

      if (nextTrack) {
        resolvedTracks.push(nextTrack)
      }

      return resolvedTracks
    }, [])
  }

  function getPlaybackCollection(trackId: string | null) {
    const queueTracks = getQueueTracks()

    if (trackId && queueTracks.some((track) => track.id === trackId)) {
      return queueTracks
    }

    return tracksRef.current
  }

  function getPreferredStartTrackId() {
    return queueTrackIdsRef.current[0] ?? tracksRef.current[0]?.id ?? null
  }

  function pickRandomTrack(collection: LocalTrack[], currentTrackId: string | null) {
    if (collection.length === 0) {
      return null
    }

    if (collection.length === 1) {
      return collection[0]
    }

    const candidates = collection.filter((track) => track.id !== currentTrackId)
    const randomIndex = Math.floor(Math.random() * candidates.length)

    return candidates[randomIndex] ?? null
  }

  useEffect(() => {
    tracksRef.current = tracks
  }, [tracks])

  useEffect(() => {
    activeTrackIdRef.current = activeTrackId
  }, [activeTrackId])

  useEffect(() => {
    queueTrackIdsRef.current = queueTrackIds
  }, [queueTrackIds])

  useEffect(() => {
    playbackModeRef.current = playbackMode
  }, [playbackMode])

  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'metadata'
    audio.volume = lastAudibleVolumeRef.current
    audioRef.current = audio

    function getQueueTracksFromRefs() {
      return queueTrackIdsRef.current.reduce<LocalTrack[]>((resolvedTracks, trackId) => {
        const nextTrack = tracksRef.current.find((track) => track.id === trackId)

        if (nextTrack) {
          resolvedTracks.push(nextTrack)
        }

        return resolvedTracks
      }, [])
    }

    function getPlaybackCollectionFromRefs(trackId: string | null) {
      const queueTracks = getQueueTracksFromRefs()

      if (trackId && queueTracks.some((track) => track.id === trackId)) {
        return queueTracks
      }

      return tracksRef.current
    }

    function syncDuration() {
      const nextDuration = Number.isFinite(audio.duration) ? audio.duration : 0
      setDurationSeconds(nextDuration)

      if (pendingRestoreTimeRef.current === null) {
        return
      }

      const restoredTime = clamp(pendingRestoreTimeRef.current, 0, nextDuration || pendingRestoreTimeRef.current)
      audio.currentTime = restoredTime
      setCurrentTimeSeconds(restoredTime)
      pendingRestoreTimeRef.current = null
    }

    function playActiveAudio() {
      setErrorMessage(null)

      void audio.play().catch(() => {
        setIsPlaying(false)
        setErrorMessage('当前浏览器阻止了自动播放，请手动点击播放。')
      })
    }

    function handleEnded() {
      const currentTrackId = activeTrackIdRef.current

      if (!currentTrackId) {
        setIsPlaying(false)
        setCurrentTimeSeconds(audio.duration || 0)
        return
      }

      if (playbackModeRef.current === 'repeat-one') {
        audio.currentTime = 0
        setCurrentTimeSeconds(0)
        playActiveAudio()
        return
      }

      const currentCollection = getPlaybackCollectionFromRefs(currentTrackId)
      const currentIndex = currentCollection.findIndex((track) => track.id === currentTrackId)
      const nextTrack =
        playbackModeRef.current === 'shuffle'
          ? pickRandomTrack(currentCollection, currentTrackId)
          : currentIndex >= 0
            ? currentCollection[currentIndex + 1] ?? null
            : null

      if (!nextTrack) {
        setIsPlaying(false)
        setCurrentTimeSeconds(audio.duration || 0)
        return
      }

      shouldAutoplayRef.current = true
      setCurrentTimeSeconds(0)
      setDurationSeconds(0)
      setErrorMessage(null)
      setActiveTrackId(nextTrack.id)
    }

    function handleError() {
      setErrorMessage(resolveAudioErrorMessage(audio))
      setIsPlaying(false)
    }

    audio.addEventListener('play', () => setIsPlaying(true))
    audio.addEventListener('pause', () => setIsPlaying(false))
    audio.addEventListener('timeupdate', () => setCurrentTimeSeconds(audio.currentTime || 0))
    audio.addEventListener('loadedmetadata', syncDuration)
    audio.addEventListener('durationchange', syncDuration)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)

    return () => {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    if (tracks.length === 0) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      shouldAutoplayRef.current = false
    }
  }, [tracks])

  useEffect(() => {
    const audio = audioRef.current

    if (!audio || !activeTrackId) {
      return
    }

    const selectedTrack = getTrackById(activeTrackId)

    if (!selectedTrack) {
      return
    }

    audio.pause()
    audio.src = selectedTrack.audioUrl
    audio.load()

    if (shouldAutoplayRef.current) {
      void audio.play().catch(() => {
        setIsPlaying(false)
        setErrorMessage('当前浏览器阻止了自动播放，请手动点击播放。')
      })
    }

    shouldAutoplayRef.current = false
  }, [activeTrackId])

  function playCurrentTrack(trackId?: string) {
    const nextTrackId = trackId ?? activeTrackId ?? getPreferredStartTrackId()
    const audio = audioRef.current

    if (!nextTrackId || !audio) {
      return
    }

    shouldAutoplayRef.current = true

    if (nextTrackId !== activeTrackIdRef.current) {
      resetTrackPlaybackState()
      setActiveTrackId(nextTrackId)
      return
    }

    setErrorMessage(null)
    void audio.play().catch(() => {
      setIsPlaying(false)
      setErrorMessage('当前浏览器阻止了播放，请再次点击播放。')
    })
  }

  function pause() {
    audioRef.current?.pause()
  }

  function togglePlayback() {
    if (isPlaying) {
      pause()
      return
    }

    playCurrentTrack()
  }

  function selectTrack(trackId: string, autoplay = false) {
    shouldAutoplayRef.current = autoplay

    if (trackId === activeTrackIdRef.current && autoplay) {
      playCurrentTrack(trackId)
      return
    }

    if (trackId !== activeTrackIdRef.current) {
      resetTrackPlaybackState()
    }

    setActiveTrackId(trackId)
  }

  function skipBy(offset: -1 | 1) {
    const currentTrackId = activeTrackIdRef.current

    if (!currentTrackId) {
      playCurrentTrack()
      return
    }

    const currentCollection = getPlaybackCollection(currentTrackId)
    const currentIndex = currentCollection.findIndex((track) => track.id === currentTrackId)
    const targetTrack =
      playbackModeRef.current === 'shuffle'
        ? pickRandomTrack(currentCollection, currentTrackId)
        : currentIndex >= 0
          ? currentCollection[currentIndex + offset] ?? null
          : null

    if (!targetTrack) {
      return
    }

    playCurrentTrack(targetTrack.id)
  }

  function seek(nextTimeSeconds: number) {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    const boundedTime = clamp(nextTimeSeconds, 0, durationSeconds || 0)
    audio.currentTime = boundedTime
    setCurrentTimeSeconds(boundedTime)
  }

  function stepTime(deltaSeconds: number) {
    seek(currentTimeSeconds + deltaSeconds)
  }

  function updateVolume(nextVolume: number) {
    const audio = audioRef.current
    const boundedVolume = clamp(nextVolume, 0, 1)

    setVolume(boundedVolume)

    if (boundedVolume > 0) {
      lastAudibleVolumeRef.current = boundedVolume
    }

    if (!audio) {
      return
    }

    audio.volume = boundedVolume

    if (boundedVolume > 0 && audio.muted) {
      audio.muted = false
      setIsMuted(false)
    }
  }

  function toggleMute() {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    if (audio.muted || volume === 0) {
      const restoredVolume = lastAudibleVolumeRef.current || 0.58
      audio.muted = false
      audio.volume = restoredVolume
      setVolume(restoredVolume)
      setIsMuted(false)
      return
    }

    audio.muted = true
    setIsMuted(true)
  }

  function cyclePlaybackMode() {
    setPlaybackMode((currentMode) => resolveNextPlaybackMode(currentMode))
  }

  function addTrackToQueue(trackId: string) {
    if (!getTrackById(trackId)) {
      return
    }

    setQueueTrackIds((currentTrackIds) =>
      currentTrackIds.includes(trackId) ? currentTrackIds : [...currentTrackIds, trackId],
    )
  }

  function removeTrackFromQueue(trackId: string) {
    setQueueTrackIds((currentTrackIds) => currentTrackIds.filter((currentTrackId) => currentTrackId !== trackId))
  }

  function moveTrackInQueue(trackId: string, offset: -1 | 1) {
    setQueueTrackIds((currentTrackIds) => {
      const currentIndex = currentTrackIds.findIndex((currentTrackId) => currentTrackId === trackId)
      const nextIndex = currentIndex + offset

      if (currentIndex < 0 || nextIndex < 0 || nextIndex >= currentTrackIds.length) {
        return currentTrackIds
      }

      const reorderedTrackIds = [...currentTrackIds]
      const [movedTrackId] = reorderedTrackIds.splice(currentIndex, 1)
      reorderedTrackIds.splice(nextIndex, 0, movedTrackId)
      return reorderedTrackIds
    })
  }

  function clearQueue() {
    setQueueTrackIds([])
  }

  function restoreSession(session: RestoredPlayerSession) {
    const audio = audioRef.current
    const nextVolume = clamp(session.volume, 0, 1)
    const restoredQueueTrackIds = Array.from(new Set(session.playlistTrackIds))

    setPlaybackMode(session.playbackMode)
    setQueueTrackIds(restoredQueueTrackIds)
    setVolume(nextVolume)
    setIsMuted(session.isMuted)

    if (nextVolume > 0) {
      lastAudibleVolumeRef.current = nextVolume
    }

    if (audio) {
      audio.volume = nextVolume
      audio.muted = session.isMuted
    }

    pendingRestoreTimeRef.current = session.activeTrackId
      ? Math.max(session.currentTimeSeconds, 0)
      : null

    setCurrentTimeSeconds(session.activeTrackId ? Math.max(session.currentTimeSeconds, 0) : 0)
    shouldAutoplayRef.current = false

    if (session.activeTrackId) {
      setActiveTrackId(session.activeTrackId)
      return
    }

    setActiveTrackId(null)
    setDurationSeconds(0)
  }

  function resetPlayer() {
    const audio = audioRef.current

    if (audio) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audio.muted = false
      audio.volume = lastAudibleVolumeRef.current
    }

    shouldAutoplayRef.current = false
    pendingRestoreTimeRef.current = null
    setActiveTrackId(null)
    setQueueTrackIds([])
    setCurrentTimeSeconds(0)
    setDurationSeconds(0)
    setIsPlaying(false)
    setIsMuted(false)
    setErrorMessage(null)
  }

  const queueTracks = queueTrackIds.reduce<LocalTrack[]>((resolvedTracks, trackId) => {
    const nextTrack = tracks.find((track) => track.id === trackId)

    if (nextTrack) {
      resolvedTracks.push(nextTrack)
    }

    return resolvedTracks
  }, [])

  const currentTrack = tracks.find((track) => track.id === activeTrackId) ?? null
  const playbackCollection =
    currentTrack && queueTracks.some((track) => track.id === currentTrack.id) ? queueTracks : tracks
  const currentIndex = currentTrack ? playbackCollection.findIndex((track) => track.id === currentTrack.id) : -1
  const canNavigateRandomly = currentTrack !== null && playbackCollection.length > 1

  return {
    activeTrackId,
    currentTrack,
    currentIndex,
    currentTimeSeconds,
    durationSeconds,
    errorMessage,
    isMuted,
    isPlaying,
    playbackMode,
    queueTracks,
    tracksCount: tracks.length,
    volume,
    canGoToPrevious:
      playbackMode === 'shuffle'
        ? canNavigateRandomly
        : currentIndex > 0,
    canGoToNext:
      playbackMode === 'shuffle'
        ? canNavigateRandomly
        : currentIndex >= 0 && currentIndex < playbackCollection.length - 1,
    isTrackQueued: (trackId: string) => queueTrackIds.includes(trackId),
    playCurrentTrack,
    pause,
    togglePlayback,
    selectTrack,
    skipToPrevious: () => skipBy(-1),
    skipToNext: () => skipBy(1),
    rewindFiveSeconds: () => stepTime(-5),
    forwardThirtySeconds: () => stepTime(30),
    cyclePlaybackMode,
    addTrackToQueue,
    removeTrackFromQueue,
    moveTrackInQueue,
    clearQueue,
    restoreSession,
    seek,
    updateVolume,
    toggleMute,
    resetPlayer,
  }
}
