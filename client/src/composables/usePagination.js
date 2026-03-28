import { ref, computed } from 'vue'

export function usePagination(fetchFn, defaultParams = {}) {
  const page = ref(1)
  const limit = ref(20)
  const params = ref({ ...defaultParams })

  const queryParams = computed(() => ({ page: page.value, limit: limit.value, ...params.value }))

  function setPage(newPage) {
    page.value = newPage
    fetchFn(queryParams.value)
  }

  function setFilters(newFilters) {
    params.value = { ...defaultParams, ...newFilters }
    page.value = 1
    fetchFn(queryParams.value)
  }

  function reset() {
    page.value = 1
    params.value = { ...defaultParams }
    fetchFn(queryParams.value)
  }

  return { page, limit, params, queryParams, setPage, setFilters, reset }
}
