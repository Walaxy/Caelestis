export type PlayerTabId = 'library' | 'queue'
export type PlaybackMode = 'sequential' | 'repeat-one' | 'shuffle'

export type PersistedTrackReference = {
  sourcePath: string
}

export type PersistedPlayerSession = {
  schemaVersion: 2
  tracks: PersistedTrackReference[]
  activeTrackSourcePath: string | null
  playlistSourcePaths: string[]
  currentTimeSeconds: number
  playbackMode: PlaybackMode
  volume: number
  isMuted: boolean
}

export type RestoredPlayerSession = {
  activeTrackId: string | null
  playlistTrackIds: string[]
  currentTimeSeconds: number
  playbackMode: PlaybackMode
  volume: number
  isMuted: boolean
}
