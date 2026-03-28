<template>
  <div class="fixed top-4 right-4 z-[100] space-y-2 max-w-sm w-full">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="flex items-start gap-3 p-4 rounded-lg shadow-lg text-sm font-medium"
        :class="colorClass(toast.type)"
      >
        <span class="flex-1">{{ toast.message }}</span>
        <button @click="removeToast(toast.id)" class="opacity-60 hover:opacity-100 flex-shrink-0 text-base leading-none">×</button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { useToast } from '@/composables/useToast'

const { toasts, removeToast } = useToast()

function colorClass(type) {
  return {
    success: 'bg-green-600 text-white',
    error: 'bg-red-600 text-white',
    warning: 'bg-yellow-500 text-white',
    info: 'bg-gray-800 text-white'
  }[type] ?? 'bg-gray-800 text-white'
}
</script>

<style scoped>
.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from { opacity: 0; transform: translateX(100%); }
.toast-leave-to { opacity: 0; transform: translateX(100%); }
</style>
