import { ref, onMounted, onUnmounted } from 'vue'

/**
 * Generic polling composable with Page Visibility API support.
 *
 * @param {Function} fn - Async function to call on each interval
 * @param {number} intervalMs - Poll interval in milliseconds (default: 15000)
 */
export function usePoll(fn, intervalMs = 15000) {
  const isPolling = ref(false)
  let timer = null

  function startPolling() {
    if (isPolling.value) return
    isPolling.value = true
    timer = setInterval(async () => {
      if (!document.hidden) {
        await fn().catch(() => {})
      }
    }, intervalMs)
  }

  function stopPolling() {
    isPolling.value = false
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      stopPolling()
    } else {
      fn().catch(() => {})
      startPolling()
    }
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange)
    startPolling()
  })

  onUnmounted(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
    stopPolling()
  })

  return { isPolling, startPolling, stopPolling }
}
