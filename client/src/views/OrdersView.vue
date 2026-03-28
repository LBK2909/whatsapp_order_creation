<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Orders</h1>
      <button @click="refresh" :disabled="loading" class="btn-secondary gap-2">
        <svg class="w-4 h-4" :class="{ 'animate-spin': loading }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
        </svg>
        Refresh
      </button>
    </div>

    <!-- Status Tabs -->
    <div class="flex gap-2 mb-4 overflow-x-auto pb-2">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        @click="setStatusFilter(tab.value)"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors"
        :class="activeTab === tab.value
          ? 'bg-brand-600 text-white'
          : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'"
      >
        {{ tab.label }}
        <span v-if="stats[tab.value] !== undefined" class="text-xs px-1.5 py-0.5 rounded-full"
          :class="activeTab === tab.value ? 'bg-white/20' : 'bg-gray-100'">
          {{ stats[tab.value] ?? 0 }}
        </span>
      </button>
    </div>

    <!-- Date Filters -->
    <div class="flex gap-3 mb-4">
      <input v-model="dateFrom" type="date" class="input max-w-[160px]" @change="applyFilters" />
      <input v-model="dateTo" type="date" class="input max-w-[160px]" @change="applyFilters" />
    </div>

    <!-- Orders List -->
    <div class="card">
      <div v-if="loading" class="p-8 text-center text-gray-400">Loading orders...</div>
      <div v-else-if="!orderStore.orders.length" class="p-8 text-center text-gray-400">
        No orders found.
      </div>
      <div v-else class="divide-y divide-gray-100">
        <OrderCard
          v-for="order in orderStore.orders"
          :key="order._id"
          :order="order"
          @click="$router.push(`/orders/${order._id}`)"
          class="cursor-pointer hover:bg-gray-50 transition-colors"
        />
      </div>

      <PaginationBar
        v-if="orderStore.pagination"
        :pagination="orderStore.pagination"
        @page-change="setPage"
        class="border-t border-gray-200"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useOrderStore } from '@/stores/orderStore'
import { useOrders } from '@/composables/useOrders'
import OrderCard from '@/components/OrderCard.vue'
import PaginationBar from '@/components/PaginationBar.vue'

const orderStore = useOrderStore()
const { loading, setPage, setFilters, refresh } = useOrders(15000)

const activeTab = ref('ALL')
const dateFrom = ref('')
const dateTo = ref('')
const stats = ref({})

const tabs = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Preparing', value: 'PREPARING' },
  { label: 'Out for Delivery', value: 'OUT_FOR_DELIVERY' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' }
]

onMounted(async () => {
  await orderStore.fetchStats()
  stats.value = orderStore.stats
})

function setStatusFilter(status) {
  activeTab.value = status
  applyFilters()
}

function applyFilters() {
  const filters = {}
  if (activeTab.value !== 'ALL') filters.status = activeTab.value
  if (dateFrom.value) filters.dateFrom = dateFrom.value
  if (dateTo.value) filters.dateTo = dateTo.value
  setFilters(filters)
}
</script>
