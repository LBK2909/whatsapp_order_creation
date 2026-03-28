<template>
  <div class="flex items-center justify-between px-4 py-3 text-sm text-gray-600">
    <span>Page {{ pagination.page }} of {{ pagination.totalPages }} · {{ pagination.total }} total</span>
    <div class="flex gap-1">
      <button
        @click="$emit('page-change', pagination.page - 1)"
        :disabled="!pagination.hasPrevPage"
        class="btn-secondary px-3 py-1 text-xs disabled:opacity-40"
      >Prev</button>
      <button
        @click="$emit('page-change', pagination.page + 1)"
        :disabled="!pagination.hasNextPage"
        class="btn-secondary px-3 py-1 text-xs disabled:opacity-40"
      >Next</button>
    </div>
  </div>
</template>

<script setup>
defineProps({ pagination: { type: Object, required: true } })
defineEmits(['page-change'])
</script>
