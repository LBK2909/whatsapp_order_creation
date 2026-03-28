<template>
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div class="card p-6 w-full max-w-sm">
      <h2 class="font-bold text-gray-900 mb-2">{{ title }}</h2>
      <p class="text-sm text-gray-600 mb-4">{{ message }}</p>

      <div v-if="withInput" class="mb-4">
        <input v-model="inputValue" class="input" :placeholder="inputPlaceholder" />
      </div>

      <div class="flex gap-2 justify-end">
        <button @click="$emit('close')" class="btn-secondary">Cancel</button>
        <button @click="handleConfirm" :class="confirmClass || 'btn-primary'">{{ confirmLabel || 'Confirm' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  title: String,
  message: String,
  confirmLabel: String,
  confirmClass: String,
  withInput: Boolean,
  inputPlaceholder: String
})

const emit = defineEmits(['confirm', 'close'])
const inputValue = ref('')

function handleConfirm() {
  emit('confirm', props.withInput ? inputValue.value : undefined)
}
</script>
