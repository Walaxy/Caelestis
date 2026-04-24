export async function loadTrackDuration(audioUrl: string) {
  return await new Promise<number | null>((resolve) => {
    const audio = new Audio()
    const timeoutId = window.setTimeout(() => finalize(null), 12000)
    let settled = false

    function cleanup() {
      window.clearTimeout(timeoutId)
      audio.removeEventListener('loadedmetadata', handleMetadata)
      audio.removeEventListener('durationchange', handleMetadata)
      audio.removeEventListener('error', handleError)
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }

    function finalize(nextDuration: number | null) {
      if (settled) {
        return
      }

      settled = true
      cleanup()
      resolve(nextDuration)
    }

    function handleMetadata() {
      const durationSeconds = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : null
      finalize(durationSeconds)
    }

    function handleError() {
      finalize(null)
    }

    audio.preload = 'metadata'
    audio.addEventListener('loadedmetadata', handleMetadata)
    audio.addEventListener('durationchange', handleMetadata)
    audio.addEventListener('error', handleError)
    audio.src = audioUrl
    audio.load()
  })
}
