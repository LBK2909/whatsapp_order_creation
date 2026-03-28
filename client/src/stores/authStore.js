import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth.api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const accessToken = ref(localStorage.getItem('accessToken') || null)

  const isAuthenticated = computed(() => !!accessToken.value && !!user.value)
  const tenantId = computed(() => user.value?.tenantId ?? null)

  async function login(credentials) {
    const { data } = await authApi.login(credentials)
    accessToken.value = data.data.accessToken
    user.value = data.data.user
    localStorage.setItem('accessToken', data.data.accessToken)
    localStorage.setItem('user', JSON.stringify(data.data.user))
  }

  async function logout() {
    try {
      await authApi.logout()
    } finally {
      accessToken.value = null
      user.value = null
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
    }
  }

  async function register(formData) {
    const { data } = await authApi.register(formData)
    return data
  }

  return { user, accessToken, isAuthenticated, tenantId, login, logout, register }
})
