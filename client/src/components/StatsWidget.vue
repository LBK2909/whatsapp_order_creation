<template>
  <div class="card p-4">
    <p class="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">{{ label }}</p>
    <p class="text-3xl font-bold" :class="valueColor">{{ value }}</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: String,
  value: [Number, String],
  color: { type: String, default: 'gray' }
})

const colorMap = {
  yellow: 'text-yellow-600',
  blue: 'text-blue-600',
  purple: 'text-purple-600',
  green: 'text-green-600',
  red: 'text-red-600',
  orange: 'text-orange-600',
  gray: 'text-gray-900'
}

const valueColor = computed(() => colorMap[props.color] ?? 'text-gray-900')
</script>
