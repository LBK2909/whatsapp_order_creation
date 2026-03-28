import { defineStore } from 'pinia'
import { ref } from 'vue'
import { customersApi } from '@/api/customers.api'

export const useCustomerStore = defineStore('customers', () => {
  const customers = ref([])
  const activeCustomer = ref(null)
  const pagination = ref(null)
  const loading = ref(false)

  async function fetchCustomers(params = {}) {
    loading.value = true
    try {
      const { data } = await customersApi.getCustomers(params)
      customers.value = data.data
      pagination.value = data.pagination
    } finally {
      loading.value = false
    }
  }

  async function fetchCustomerById(id) {
    loading.value = true
    try {
      const { data } = await customersApi.getCustomerById(id)
      activeCustomer.value = data.data
    } finally {
      loading.value = false
    }
  }

  return { customers, activeCustomer, pagination, loading, fetchCustomers, fetchCustomerById }
})
