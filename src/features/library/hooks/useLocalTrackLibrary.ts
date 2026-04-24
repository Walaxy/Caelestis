import { useEffect, useRef, useState } from 'react'
import { createTrackFromBrowserFile, createTrackFromTauriPath, isSupportedAudioName } from '../utils/createLocalTrack'
import { loadTrackDuration } from '../utils/loadTrackDuration'
import type { LocalTrack } from '../types'

export function useLocalTrackLibrary() {
  const [tracks, setTracks] = useState<LocalTrack[]>([])
  const objectUrlsRef = useRef<string[]>([])
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false

      for (const objectUrl of objectUrlsRef.current) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [])

  async function hydrateTrackDurations(importedTracks: LocalTrack[]) {
    const durations = await Promise.all(
      importedTracks.map(async (track) => ({
        id: track.id,
        durationSeconds: await loadTrackDuration(track.audioUrl),
      })),
    )

    if (!isMountedRef.current) {
      return
    }

    setTracks((currentTracks) =>
      currentTracks.map((track) => {
        const resolvedTrack = durations.find((duration) => duration.id === track.id)

        if (!resolvedTrack) {
          return track
        }

        return {
          ...track,
          durationSeconds: resolvedTrack.durationSeconds,
        }
      }),
    )
  }

  function importFiles(fileList: FileList | null) {
    if (!fileList) {
      return []
    }

    const importedTracks = Array.from(fileList)
      .filter((file) => isSupportedAudioName(file.name) || file.type.startsWith('audio/'))
      .map((file) => {
        const track = createTrackFromBrowserFile(file)
        objectUrlsRef.current.push(track.audioUrl)
        return track
      })

    if (importedTracks.length === 0) {
      return []
    }

    setTracks((currentTracks) => [...currentTracks, ...importedTracks])
    void hydrateTrackDurations(importedTracks)

    return importedTracks
  }

  function importTauriFilePaths(filePaths: string[]) {
    const importedTracks = filePaths
      .filter((filePath) => isSupportedAudioName(filePath))
      .map((filePath) => createTrackFromTauriPath(filePath))

    if (importedTracks.length === 0) {
      return []
    }

    setTracks((currentTracks) => [...currentTracks, ...importedTracks])
    void hydrateTrackDurations(importedTracks)

    return importedTracks
  }

  function clearTracks() {
    for (const objectUrl of objectUrlsRef.current) {
      URL.revokeObjectURL(objectUrl)
    }

    objectUrlsRef.current = []
    setTracks([])
  }

  return {
    tracks,
    importFiles,
    importTauriFilePaths,
    clearTracks,
  }
}
