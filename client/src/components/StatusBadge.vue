<template>
  <span class="badge" :class="colorClass">{{ label }}</span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ status: { type: String, required: true } })

const config = {
  PENDING:          { label: 'Pending',          classes: 'bg-yellow-100 text-yellow-800' },
  CONFIRMED:        { label: 'Confirmed',         classes: 'bg-blue-100 text-blue-800' },
  PREPARING:        { label: 'Preparing',         classes: 'bg-purple-100 text-purple-800' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery',  classes: 'bg-orange-100 text-orange-800' },
  DELIVERED:        { label: 'Delivered',         classes: 'bg-green-100 text-green-800' },
  CANCELLED:        { label: 'Cancelled',         classes: 'bg-red-100 text-red-800' }
}

const colorClass = computed(() => config[props.status]?.classes ?? 'bg-gray-100 text-gray-800')
const label = computed(() => config[props.status]?.label ?? props.status)
</script>
