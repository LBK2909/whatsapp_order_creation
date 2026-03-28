<template>
  <div class="p-6 max-w-3xl">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Settings</h1>
      <p class="text-gray-500 text-sm mt-1">Configure your WhatsApp order automation</p>
    </div>

    <div v-if="tenantStore.loading" class="p-8 text-center text-gray-400">Loading settings...</div>

    <div v-else class="space-y-6">

      <!-- WhatsApp Config -->
      <div class="card p-6">
        <h2 class="font-semibold text-gray-900 mb-4">WhatsApp Configuration</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Phone Number ID</label>
            <input v-model="form.whatsapp.phoneNumberId" class="input" placeholder="From Meta Developer Console" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Access Token</label>
            <input v-model="form.whatsapp.accessToken" type="password" class="input" placeholder="Meta system user token" />
            <p class="text-xs text-gray-400 mt-1">{{ settings?.whatsapp?.hasAccessToken ? '✓ Token is set' : 'Not set' }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">WhatsApp Business Account ID</label>
            <input v-model="form.whatsapp.wabaId" class="input" placeholder="WABA ID" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Admin Number (for order alerts)</label>
            <input v-model="form.whatsapp.adminNumber" class="input" placeholder="+919876543210" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Webhook Verify Token</label>
            <div class="flex items-center gap-2">
              <input :value="settings?.whatsapp?.verifyToken" class="input bg-gray-50" readonly />
              <button @click="copyVerifyToken" class="btn-secondary text-xs whitespace-nowrap">Copy</button>
            </div>
            <p class="text-xs text-gray-400 mt-1">Set this in Meta Developer Console → Webhooks</p>
          </div>
        </div>
      </div>

      <!-- Menu Settings -->
      <div class="card p-6">
        <h2 class="font-semibold text-gray-900 mb-4">Menu Settings</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Display Mode</label>
            <div class="flex gap-3">
              <label class="flex items-center gap-2 cursor-pointer">
                <input v-model="form.menuDisplayMode" type="radio" value="FLAT" class="text-brand-600" />
                <span class="text-sm">Flat list</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input v-model="form.menuDisplayMode" type="radio" value="CATEGORIZED" class="text-brand-600" />
                <span class="text-sm">Categorized</span>
              </label>
            </div>
          </div>
          <label class="flex items-center gap-3 cursor-pointer">
            <input v-model="form.menuImagesEnabled" type="checkbox" class="rounded text-brand-600" />
            <span class="text-sm font-medium text-gray-700">Enable menu item images</span>
          </label>
        </div>
      </div>

      <!-- Payment Settings -->
      <div class="card p-6">
        <h2 class="font-semibold text-gray-900 mb-4">Payment Methods</h2>
        <div class="space-y-3">
          <label class="flex items-center gap-3 cursor-pointer">
            <input v-model="form.paymentMethods" type="checkbox" value="COD" class="rounded text-brand-600" />
            <span class="text-sm font-medium text-gray-700">Cash on Delivery</span>
          </label>
          <label class="flex items-center gap-3 cursor-pointer">
            <input v-model="form.paymentMethods" type="checkbox" value="UPI" class="rounded text-brand-600" />
            <span class="text-sm font-medium text-gray-700">UPI</span>
          </label>
          <div v-if="form.paymentMethods.includes('UPI')">
            <label class="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
            <input v-model="form.upiId" class="input max-w-xs" placeholder="yourname@upi" />
          </div>
        </div>
      </div>

      <!-- Delivery Settings -->
      <div class="card p-6">
        <h2 class="font-semibold text-gray-900 mb-4">Delivery Settings</h2>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Delivery Fee (₹)</label>
            <input v-model.number="form.deliveryFee" type="number" min="0" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Free Delivery Above (₹)</label>
            <input v-model.number="form.freeDeliveryAbove" type="number" min="0" class="input" placeholder="Leave empty to disable" />
          </div>
        </div>
      </div>

      <!-- GST Settings -->
      <div class="card p-6">
        <h2 class="font-semibold text-gray-900 mb-4">Tax / GST</h2>
        <div class="space-y-3">
          <label class="flex items-center gap-3 cursor-pointer">
            <input v-model="form.gstEnabled" type="checkbox" class="rounded text-brand-600" />
            <span class="text-sm font-medium text-gray-700">Enable GST</span>
          </label>
          <div v-if="form.gstEnabled">
            <label class="block text-sm font-medium text-gray-700 mb-1">GST Percentage (%)</label>
            <input v-model.number="form.gstPercent" type="number" min="0" max="100" class="input max-w-xs" />
          </div>
        </div>
      </div>

      <!-- Business Messages -->
      <div class="card p-6">
        <h2 class="font-semibold text-gray-900 mb-4">Business Messages</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Greeting Message</label>
            <textarea v-model="form.businessGreeting" class="input h-24 resize-none" placeholder="Custom greeting (leave empty for default)" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Order Confirmation Message</label>
            <textarea v-model="form.orderConfirmationMessage" class="input h-24 resize-none" placeholder="Custom confirmation (leave empty for default)" />
          </div>
        </div>
      </div>

      <!-- Save Button -->
      <div class="flex justify-end">
        <button @click="saveSettings" :disabled="tenantStore.saving" class="btn-primary">
          {{ tenantStore.saving ? 'Saving...' : 'Save Settings' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useTenantStore } from '@/stores/tenantStore'
import { useToast } from '@/composables/useToast'

const tenantStore = useTenantStore()
const { success, error } = useToast()

const settings = ref(null)

const form = ref({
  menuDisplayMode: 'FLAT',
  menuImagesEnabled: false,
  paymentMethods: ['COD'],
  upiId: '',
  deliveryFee: 0,
  freeDeliveryAbove: null,
  gstEnabled: false,
  gstPercent: 0,
  businessGreeting: '',
  orderConfirmationMessage: '',
  whatsapp: {
    phoneNumberId: '',
    accessToken: '',
    wabaId: '',
    adminNumber: ''
  }
})

onMounted(async () => {
  await tenantStore.fetchSettings()
  populateForm()
})

function populateForm() {
  const s = tenantStore.settings
  if (!s) return
  settings.value = s
  Object.assign(form.value, {
    menuDisplayMode: s.settings?.menuDisplayMode ?? 'FLAT',
    menuImagesEnabled: s.settings?.menuImagesEnabled ?? false,
    paymentMethods: s.settings?.paymentMethods ?? ['COD'],
    upiId: s.settings?.upiId ?? '',
    deliveryFee: s.settings?.deliveryFee ?? 0,
    freeDeliveryAbove: s.settings?.freeDeliveryAbove ?? null,
    gstEnabled: s.settings?.gstEnabled ?? false,
    gstPercent: s.settings?.gstPercent ?? 0,
    businessGreeting: s.settings?.businessGreeting ?? '',
    orderConfirmationMessage: s.settings?.orderConfirmationMessage ?? '',
    whatsapp: {
      phoneNumberId: s.whatsapp?.phoneNumberId ?? '',
      accessToken: '',
      wabaId: s.whatsapp?.wabaId ?? '',
      adminNumber: s.whatsapp?.adminNumber ?? ''
    }
  })
}

async function saveSettings() {
  try {
    const payload = {
      menuDisplayMode: form.value.menuDisplayMode,
      menuImagesEnabled: form.value.menuImagesEnabled,
      paymentMethods: form.value.paymentMethods,
      upiId: form.value.upiId || null,
      deliveryFee: form.value.deliveryFee,
      freeDeliveryAbove: form.value.freeDeliveryAbove || null,
      gstEnabled: form.value.gstEnabled,
      gstPercent: form.value.gstPercent,
      businessGreeting: form.value.businessGreeting || null,
      orderConfirmationMessage: form.value.orderConfirmationMessage || null
    }

    const whatsappPayload = {}
    if (form.value.whatsapp.phoneNumberId) whatsappPayload.phoneNumberId = form.value.whatsapp.phoneNumberId
    if (form.value.whatsapp.accessToken) whatsappPayload.accessToken = form.value.whatsapp.accessToken
    if (form.value.whatsapp.wabaId) whatsappPayload.wabaId = form.value.whatsapp.wabaId
    if (form.value.whatsapp.adminNumber) whatsappPayload.adminNumber = form.value.whatsapp.adminNumber

    await tenantStore.updateSettings({ ...payload, whatsapp: whatsappPayload })
    success('Settings saved successfully')
    form.value.whatsapp.accessToken = '' // Clear token field after save
    settings.value = tenantStore.settings
  } catch (err) {
    error(err.response?.data?.message || 'Failed to save settings')
  }
}

function copyVerifyToken() {
  const token = settings.value?.whatsapp?.verifyToken
  if (token) {
    navigator.clipboard.writeText(token)
    success('Verify token copied!')
  }
}
</script>
