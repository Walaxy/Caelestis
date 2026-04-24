import { convertFileSrc } from '@tauri-apps/api/core'
import type { LocalTrack } from '../types'

function normalizeTrackTitle(fileName: string) {
  const stripped = fileName.replace(/\.[^/.]+$/, '')
  const spaced = stripped.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()

  if (!spaced) {
    return 'Untitled Session'
  }

  return spaced
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function inferMimeTypeFromName(fileName: string, explicitMimeType?: string) {
  if (explicitMimeType) {
    return explicitMimeType
  }

  const extension = fileName.split('.').pop()?.toLowerCase()

  switch (extension) {
    case 'mp3':
      return 'audio/mpeg'
    case 'wav':
      return 'audio/wav'
    case 'm4a':
      return 'audio/mp4'
    case 'ogg':
      return 'audio/ogg'
    case 'flac':
      return 'audio/flac'
    default:
      return 'audio/*'
  }
}

export function resolveTrackFormatLabel(fileName: string, explicitMimeType?: string) {
  const extension = fileName.split('.').pop()?.toLowerCase()

  if (extension) {
    return extension.toUpperCase()
  }

  return inferMimeTypeFromName(fileName, explicitMimeType).replace('audio/', '').toUpperCase()
}

function getFileNameFromPath(filePath: string) {
  const normalizedPath = filePath.replace(/^file:\/\//i, '')
  const parts = normalizedPath.split(/[\\/]/).filter(Boolean)
  return parts.at(-1) ?? filePath
}

export function isSupportedAudioName(fileName: string) {
  return /\.(mp3|wav|m4a|ogg|flac)$/i.test(fileName)
}

export function createTrackFromBrowserFile(file: File): LocalTrack {
  return {
    id: crypto.randomUUID(),
    fileName: file.name,
    title: normalizeTrackTitle(file.name),
    audioUrl: URL.createObjectURL(file),
    durationSeconds: null,
    formatLabel: resolveTrackFormatLabel(file.name, file.type),
    mimeType: inferMimeTypeFromName(file.name, file.type),
    fileSizeBytes: file.size,
    importedAt: Date.now(),
    source: 'browser-file',
    sourcePath: null,
  }
}

export function createTrackFromTauriPath(filePath: string): LocalTrack {
  const fileName = getFileNameFromPath(filePath)

  return {
    id: crypto.randomUUID(),
    fileName,
    title: normalizeTrackTitle(fileName),
    audioUrl: convertFileSrc(filePath),
    durationSeconds: null,
    formatLabel: resolveTrackFormatLabel(fileName),
    mimeType: inferMimeTypeFromName(fileName),
    fileSizeBytes: null,
    importedAt: Date.now(),
    source: 'tauri-path',
    sourcePath: filePath,
  }
}
