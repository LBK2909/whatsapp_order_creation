<template>
  <div class="p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
      <p class="text-gray-500 text-sm mt-1">Overview of your order activity</p>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <StatsWidget label="Pending" :value="stats.PENDING ?? 0" color="yellow" icon="clock" />
      <StatsWidget label="Confirmed" :value="stats.CONFIRMED ?? 0" color="blue" icon="check" />
      <StatsWidget label="Preparing" :value="stats.PREPARING ?? 0" color="purple" icon="fire" />
      <StatsWidget label="Delivered Today" :value="stats.DELIVERED ?? 0" color="green" icon="truck" />
    </div>

    <!-- Recent Orders -->
    <div class="card">
      <div class="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 class="font-semibold text-gray-900">Recent Orders</h2>
        <router-link to="/orders" class="text-brand-600 text-sm font-medium hover:underline">View all</router-link>
      </div>

      <div v-if="loading" class="p-8 text-center text-gray-400">Loading...</div>

      <div v-else-if="!recentOrders.length" class="p-8 text-center text-gray-400">
        No orders yet. Orders placed via WhatsApp will appear here.
      </div>

      <div v-else class="divide-y divide-gray-100">
        <OrderCard
          v-for="order in recentOrders"
          :key="order._id"
          :order="order"
          @click="$router.push(`/orders/${order._id}`)"
          class="cursor-pointer"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useOrderStore } from '@/stores/orderStore'
import { useTenantStore } from '@/stores/tenantStore'
import StatsWidget from '@/components/StatsWidget.vue'
import OrderCard from '@/components/OrderCard.vue'

const orderStore = useOrderStore()
const tenantStore = useTenantStore()

const loading = ref(true)
const recentOrders = ref([])
const stats = ref({})

onMounted(async () => {
  await Promise.all([
    tenantStore.fetchSettings(),
    orderStore.fetchStats().then(() => { stats.value = orderStore.stats }),
    orderStore.fetchOrders({ limit: 5 }).then(() => { recentOrders.value = orderStore.orders })
  ])
  loading.value = false
})
</script>
