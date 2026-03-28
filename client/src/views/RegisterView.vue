<template>
  <div class="min-h-screen bg-gradient-to-br from-brand-50 to-green-100 flex items-center justify-center p-4">
    <div class="card w-full max-w-md p-8">
      <div class="text-center mb-8">
        <h1 class="text-2xl font-bold text-gray-900">Register Your Business</h1>
        <p class="text-gray-500 text-sm mt-1">Set up WhatsApp order automation</p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
          <input v-model="form.businessName" type="text" class="input" placeholder="My Restaurant" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
          <input v-model="form.ownerName" type="text" class="input" placeholder="John Doe" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input v-model="form.email" type="email" class="input" placeholder="you@business.com" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input v-model="form.password" type="password" class="input" placeholder="Min 8 characters" minlength="8" required />
        </div>

        <div v-if="errorMsg" class="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{{ errorMsg }}</div>
        <div v-if="success" class="text-green-600 text-sm bg-green-50 p-3 rounded-lg">
          Account created! <router-link to="/login" class="font-semibold underline">Sign in now</router-link>
        </div>

        <button type="submit" class="btn-primary w-full" :disabled="loading">
          <span v-if="loading">Creating account...</span>
          <span v-else>Create Account</span>
        </button>
      </form>

      <p class="text-center text-sm text-gray-600 mt-6">
        Already have an account?
        <router-link to="/login" class="text-brand-600 font-medium hover:underline">Sign in</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const form = ref({ businessName: '', ownerName: '', email: '', password: '' })
const loading = ref(false)
const errorMsg = ref('')
const success = ref(false)

async function handleRegister() {
  loading.value = true
  errorMsg.value = ''
  success.value = false
  try {
    await authStore.register(form.value)
    success.value = true
    form.value = { businessName: '', ownerName: '', email: '', password: '' }
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Registration failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
