import { useOrderStore } from '@/stores/orderStore'
import { usePoll } from './usePoll'
import { usePagination } from './usePagination'

export function useOrders(pollInterval = 15000) {
  const orderStore = useOrderStore()

  const { queryParams, setPage, setFilters, reset } = usePagination(
    (params) => orderStore.fetchOrders(params)
  )

  const { isPolling, stopPolling, startPolling } = usePoll(
    () => orderStore.fetchOrders(queryParams.value),
    pollInterval
  )

  async function refresh() {
    await orderStore.fetchOrders(queryParams.value)
  }

  return {
    orders: orderStore.orders,
    pagination: orderStore.pagination,
    loading: orderStore.loading,
    isPolling,
    queryParams,
    setPage,
    setFilters,
    reset,
    refresh,
    stopPolling,
    startPolling
  }
}
