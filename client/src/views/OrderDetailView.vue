<template>
  <div class="p-6">
    <!-- Back Button -->
    <button @click="$router.back()" class="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
      </svg>
      Back to Orders
    </button>

    <div v-if="loading" class="p-8 text-center text-gray-400">Loading order...</div>

    <div v-else-if="order" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Left: Order Info -->
      <div class="space-y-4">
        <div class="card p-4">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h1 class="text-lg font-bold text-gray-900">{{ order.orderId }}</h1>
              <p class="text-sm text-gray-500">{{ formatDate(order.createdAt) }}</p>
            </div>
            <StatusBadge :status="order.status" />
          </div>

          <!-- Customer -->
          <div class="mb-4 p-3 bg-gray-50 rounded-lg">
            <p class="text-xs font-medium text-gray-500 mb-1">CUSTOMER</p>
            <p class="font-medium text-gray-900">{{ order.customerId?.name ?? 'Unknown' }}</p>
            <p class="text-sm text-gray-600">{{ order.contactPhone }}</p>
            <p class="text-sm text-gray-600">{{ order.deliveryAddress }}</p>
          </div>

          <!-- Items -->
          <div class="mb-4">
            <p class="text-xs font-medium text-gray-500 mb-2">ITEMS</p>
            <div class="space-y-2">
              <div v-for="item in order.items" :key="item.menuItemId" class="flex justify-between text-sm">
                <span class="text-gray-700">{{ item.quantity }}x {{ item.name }}</span>
                <span class="text-gray-900 font-medium">₹{{ (item.price * item.quantity).toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <!-- Totals -->
          <div class="border-t border-gray-200 pt-3 space-y-1.5 text-sm">
            <div class="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{{ order.subtotal }}</span></div>
            <div class="flex justify-between text-gray-600"><span>Delivery</span><span>₹{{ order.deliveryFee }}</span></div>
            <div v-if="order.gstAmount" class="flex justify-between text-gray-600"><span>GST</span><span>₹{{ order.gstAmount }}</span></div>
            <div class="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2 mt-1"><span>Total</span><span>₹{{ order.total }}</span></div>
          </div>

          <!-- Payment -->
          <div class="mt-3 flex justify-between text-sm">
            <span class="text-gray-500">Payment:</span>
            <span class="font-medium">{{ order.paymentMethod }}</span>
          </div>
          <div v-if="order.specialInstructions" class="mt-2 p-2 bg-yellow-50 rounded text-sm text-yellow-800">
            📝 {{ order.specialInstructions }}
          </div>
        </div>

        <!-- Status Update -->
        <div class="card p-4">
          <p class="text-sm font-medium text-gray-700 mb-3">Update Status</p>
          <div class="flex gap-2 flex-wrap">
            <button
              v-for="next in validNextStatuses"
              :key="next"
              @click="handleStatusUpdate(next)"
              :disabled="updatingStatus"
              class="btn-primary text-xs"
            >
              Mark as {{ formatStatus(next) }}
            </button>
            <button
              v-if="canCancel"
              @click="showCancelModal = true"
              class="btn-danger text-xs"
            >
              Cancel Order
            </button>
          </div>
        </div>
      </div>

      <!-- Right: Conversation -->
      <div class="card flex flex-col" style="max-height: 80vh;">
        <div class="p-4 border-b border-gray-200">
          <h2 class="font-semibold text-gray-900">Conversation</h2>
          <p class="text-xs text-gray-500">WhatsApp: {{ order.waId }}</p>
        </div>
        <ConversationTimeline :waId="order.waId" class="flex-1 overflow-auto" />
        <AdminReplyBox :waId="order.waId" class="border-t border-gray-200" />
      </div>
    </div>

    <!-- Cancel Modal -->
    <ConfirmModal
      v-if="showCancelModal"
      title="Cancel Order"
      :message="`Cancel order ${order?.orderId}?`"
      confirm-label="Cancel Order"
      confirm-class="btn-danger"
      :with-input="true"
      input-placeholder="Reason for cancellation (optional)"
      @confirm="handleCancel"
      @close="showCancelModal = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useOrderStore } from '@/stores/orderStore'
import { useToast } from '@/composables/useToast'
import { VALID_TRANSITIONS } from '@/utils/orderStatus'
import StatusBadge from '@/components/StatusBadge.vue'
import ConversationTimeline from '@/components/ConversationTimeline.vue'
import AdminReplyBox from '@/components/AdminReplyBox.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'

const route = useRoute()
const orderStore = useOrderStore()
const { success, error } = useToast()

const loading = ref(true)
const updatingStatus = ref(false)
const showCancelModal = ref(false)

const order = computed(() => orderStore.activeOrder)

const validNextStatuses = computed(() => {
  if (!order.value) return []
  return VALID_TRANSITIONS[order.value.status] ?? []
})

const canCancel = computed(() => {
  if (!order.value) return false
  return !['DELIVERED', 'CANCELLED'].includes(order.value.status)
})

onMounted(async () => {
  await orderStore.fetchOrderById(route.params.id)
  loading.value = false
})

async function handleStatusUpdate(newStatus) {
  updatingStatus.value = true
  try {
    await orderStore.updateStatus(order.value._id, newStatus)
    success(`Order marked as ${formatStatus(newStatus)}`)
  } catch (err) {
    error(err.response?.data?.message || 'Failed to update status')
  } finally {
    updatingStatus.value = false
  }
}

async function handleCancel(reason) {
  showCancelModal.value = false
  try {
    await orderStore.cancelOrder(order.value._id, reason)
    success('Order cancelled')
  } catch (err) {
    error(err.response?.data?.message || 'Failed to cancel order')
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

function formatStatus(status) {
  return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
}
</script>
