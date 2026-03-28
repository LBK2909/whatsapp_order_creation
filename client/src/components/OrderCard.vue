<template>
  <div class="p-4 flex items-start justify-between gap-3">
    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2 mb-1">
        <span class="font-semibold text-gray-900 text-sm">{{ order.orderId }}</span>
        <StatusBadge :status="order.status" />
      </div>
      <p class="text-sm text-gray-600 truncate">
        {{ order.customerId?.name ?? 'Unknown' }} · {{ order.items?.length }} item{{ order.items?.length !== 1 ? 's' : '' }}
      </p>
      <p class="text-xs text-gray-400 mt-0.5">{{ formatDate(order.createdAt) }}</p>
    </div>
    <div class="text-right flex-shrink-0">
      <p class="font-bold text-gray-900">₹{{ order.total }}</p>
      <p class="text-xs text-gray-400">{{ order.paymentMethod }}</p>
    </div>
  </div>
</template>

<script setup>
import StatusBadge from './StatusBadge.vue'

defineProps({ order: { type: Object, required: true } })

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  })
}
</script>
