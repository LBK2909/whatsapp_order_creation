import { defineStore } from 'pinia'
import { ref } from 'vue'
import { tenantApi } from '@/api/tenant.api'

export const useTenantStore = defineStore('tenant', () => {
  const settings = ref(null)
  const loading = ref(false)
  const saving = ref(false)

  async function fetchSettings() {
    loading.value = true
    try {
      const { data } = await tenantApi.getSettings()
      settings.value = data.data
    } finally {
      loading.value = false
    }
  }

  async function updateSettings(updates) {
    saving.value = true
    try {
      const { data } = await tenantApi.updateSettings(updates)
      settings.value = data.data
      return data.data
    } finally {
      saving.value = false
    }
  }

  return { settings, loading, saving, fetchSettings, updateSettings }
})
