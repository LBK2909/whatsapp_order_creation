import { onMounted } from 'vue'
import { useMenuStore } from '@/stores/menuStore'
import { useToast } from './useToast'

export function useMenu() {
  const menuStore = useMenuStore()
  const { success, error } = useToast()

  onMounted(() => {
    menuStore.fetchItems()
    menuStore.fetchCategories()
  })

  async function saveItem(formData, itemId = null) {
    try {
      if (itemId) {
        await menuStore.updateItem(itemId, formData)
        success('Item updated')
      } else {
        await menuStore.createItem(formData)
        success('Item created')
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to save item')
      throw err
    }
  }

  async function removeItem(id) {
    try {
      await menuStore.deleteItem(id)
      success('Item removed from menu')
    } catch (err) {
      error('Failed to remove item')
    }
  }

  return {
    items: menuStore.items,
    categories: menuStore.categories,
    loading: menuStore.loading,
    saveItem,
    removeItem
  }
}
