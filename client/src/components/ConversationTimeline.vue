<template>
  <div class="p-4 space-y-3 overflow-y-auto" ref="timelineRef">
    <div v-if="loading" class="text-center text-gray-400 py-4">Loading conversation...</div>
    <div v-else-if="!messages.length" class="text-center text-gray-400 py-4 text-sm">No messages yet.</div>

    <div v-for="(msg, idx) in messages" :key="idx"
      class="flex gap-2"
      :class="msg.role === 'customer' ? 'justify-start' : 'justify-end'">

      <div class="max-w-[80%] rounded-xl px-3 py-2 text-sm"
        :class="{
          'bg-gray-100 text-gray-900': msg.role === 'customer',
          'bg-brand-600 text-white': msg.role === 'bot',
          'bg-blue-500 text-white': msg.role === 'admin'
        }">
        <p class="whitespace-pre-wrap break-words">{{ msg.content }}</p>
        <p class="text-xs mt-1 opacity-60">
          {{ msg.role === 'admin' ? '👤 Admin · ' : msg.role === 'bot' ? '🤖 Bot · ' : '👤 ' }}
          {{ formatTime(msg.timestamp) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import { conversationsApi } from '@/api/conversations.api'

const props = defineProps({ waId: { type: String, required: true } })

const messages = ref([])
const loading = ref(true)
const timelineRef = ref(null)

async function loadConversation() {
  try {
    const { data } = await conversationsApi.getConversation(props.waId)
    messages.value = data.data?.messages ?? []
    await nextTick()
    scrollToBottom()
  } catch {
    messages.value = []
  } finally {
    loading.value = false
  }
}

function scrollToBottom() {
  if (timelineRef.value) {
    timelineRef.value.scrollTop = timelineRef.value.scrollHeight
  }
}

function formatTime(ts) {
  return new Date(ts).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  })
}

// Expose method to append new messages optimistically
function appendMessage(msg) {
  messages.value.push(msg)
  nextTick(scrollToBottom)
}

defineExpose({ appendMessage, loadConversation })

onMounted(loadConversation)
watch(() => props.waId, loadConversation)
</script>
