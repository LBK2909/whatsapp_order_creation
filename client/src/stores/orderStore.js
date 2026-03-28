import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ordersApi } from '@/api/orders.api'

export const useOrderStore = defineStore('orders', () => {
  const orders = ref([])
  const activeOrder = ref(null)
  const pagination = ref(null)
  const stats = ref({})
  const loading = ref(false)
  const error = ref(null)

  async function fetchOrders(params = {}) {
    loading.value = true
    error.value = null
    try {
      const { data } = await ordersApi.getOrders(params)
      orders.value = data.data
      pagination.value = data.pagination
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to load orders'
    } finally {
      loading.value = false
    }
  }

  async function fetchOrderById(id) {
    loading.value = true
    try {
      const { data } = await ordersApi.getOrderById(id)
      activeOrder.value = data.data
    } finally {
      loading.value = false
    }
  }

  async function fetchStats() {
    try {
      const { data } = await ordersApi.getStats()
      stats.value = data.data
    } catch {}
  }

  async function updateStatus(id, status) {
    const { data } = await ordersApi.updateStatus(id, status)
    if (activeOrder.value?._id === id) activeOrder.value = data.data
    const idx = orders.value.findIndex((o) => o._id === id)
    if (idx !== -1) orders.value[idx] = data.data
    return data.data
  }

  async function cancelOrder(id, cancelReason) {
    const { data } = await ordersApi.cancelOrder(id, cancelReason)
    if (activeOrder.value?._id === id) activeOrder.value = data.data
    const idx = orders.value.findIndex((o) => o._id === id)
    if (idx !== -1) orders.value[idx] = data.data
    return data.data
  }

  return { orders, activeOrder, pagination, stats, loading, error, fetchOrders, fetchOrderById, fetchStats, updateStatus, cancelOrder }
})
