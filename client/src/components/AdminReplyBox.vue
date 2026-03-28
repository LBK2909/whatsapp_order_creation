<template>
  <div class="p-3 flex gap-2">
    <input
      v-model="replyText"
      class="input flex-1"
      placeholder="Type a message..."
      @keydown.enter.prevent="sendReply"
      :disabled="sending"
    />
    <button @click="sendReply" :disabled="!replyText.trim() || sending" class="btn-primary px-4">
      <svg v-if="sending" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke-width="4"/>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
      </svg>
      <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
      </svg>
    </button>
  </div>
</template>

<script setup>
import { ref, getCurrentInstance } from 'vue'
import { conversationsApi } from '@/api/conversations.api'
import { useToast } from '@/composables/useToast'

const props = defineProps({ waId: { type: String, required: true } })
const emit = defineEmits(['message-sent'])

const { error } = useToast()
const replyText = ref('')
const sending = ref(false)

async function sendReply() {
  const text = replyText.value.trim()
  if (!text) return

  sending.value = true
  const optimistic = { role: 'admin', content: text, timestamp: new Date().toISOString() }
  emit('message-sent', optimistic)
  replyText.value = ''

  try {
    await conversationsApi.sendReply(props.waId, text)
  } catch (err) {
    error(err.response?.data?.message || 'Failed to send message')
  } finally {
    sending.value = false
  }
}
</script>
