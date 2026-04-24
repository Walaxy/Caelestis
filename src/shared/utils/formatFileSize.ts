export function formatFileSize(fileSizeBytes: number | null) {
  if (fileSizeBytes === null || fileSizeBytes <= 0) {
    return '未知大小'
  }

  if (fileSizeBytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(fileSizeBytes / 1024))} KB`
  }

  return `${(fileSizeBytes / (1024 * 1024)).toFixed(1)} MB`
}
