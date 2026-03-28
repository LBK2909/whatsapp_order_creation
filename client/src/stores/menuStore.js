import { defineStore } from 'pinia'
import { ref } from 'vue'
import { menuApi } from '@/api/menu.api'

export const useMenuStore = defineStore('menu', () => {
  const items = ref([])
  const categories = ref([])
  const loading = ref(false)

  async function fetchItems() {
    loading.value = true
    try {
      const { data } = await menuApi.getItems()
      items.value = data.data
    } finally {
      loading.value = false
    }
  }

  async function fetchCategories() {
    const { data } = await menuApi.getCategories()
    categories.value = data.data
  }

  async function createItem(formData) {
    const { data } = await menuApi.createItem(formData)
    items.value.unshift(data.data)
    return data.data
  }

  async function updateItem(id, formData) {
    const { data } = await menuApi.updateItem(id, formData)
    const idx = items.value.findIndex((i) => i._id === id)
    if (idx !== -1) items.value[idx] = data.data
    return data.data
  }

  async function deleteItem(id) {
    await menuApi.deleteItem(id)
    const idx = items.value.findIndex((i) => i._id === id)
    if (idx !== -1) items.value[idx] = { ...items.value[idx], available: false }
  }

  async function createCategory(formData) {
    const { data } = await menuApi.createCategory(formData)
    categories.value.push(data.data)
    return data.data
  }

  async function updateCategory(id, formData) {
    const { data } = await menuApi.updateCategory(id, formData)
    const idx = categories.value.findIndex((c) => c._id === id)
    if (idx !== -1) categories.value[idx] = data.data
    return data.data
  }

  async function deleteCategory(id) {
    await menuApi.deleteCategory(id)
    categories.value = categories.value.filter((c) => c._id !== id)
  }

  return {
    items, categories, loading,
    fetchItems, fetchCategories,
    createItem, updateItem, deleteItem,
    createCategory, updateCategory, deleteCategory
  }
})
