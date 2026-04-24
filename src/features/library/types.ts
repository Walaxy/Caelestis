export type LocalTrack = {
  id: string
  fileName: string
  title: string
  audioUrl: string
  durationSeconds: number | null
  formatLabel: string
  mimeType: string
  fileSizeBytes: number | null
  importedAt: number
  source: 'browser-file' | 'tauri-path'
  sourcePath: string | null
}
