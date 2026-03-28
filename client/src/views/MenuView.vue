<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Menu</h1>
      <div class="flex gap-2">
        <button @click="showCategoryForm = true" class="btn-secondary">+ Category</button>
        <button @click="openItemForm(null)" class="btn-primary">+ Add Item</button>
      </div>
    </div>

    <!-- Category Management -->
    <div v-if="menuStore.categories.length" class="card p-4 mb-4">
      <p class="text-sm font-medium text-gray-700 mb-3">Categories</p>
      <div class="flex flex-wrap gap-2">
        <span v-for="cat in menuStore.categories" :key="cat._id"
          class="flex items-center gap-1.5 px-3 py-1 bg-gray-100 rounded-full text-sm">
          {{ cat.name }}
          <button @click="deleteCategory(cat._id)" class="text-gray-400 hover:text-red-500 text-xs">×</button>
        </span>
      </div>
    </div>

    <!-- Menu Items -->
    <div v-if="menuStore.loading" class="p-8 text-center text-gray-400">Loading menu...</div>

    <div v-else-if="!menuStore.items.length" class="card p-8 text-center text-gray-400">
      No menu items yet. Add your first item to get started.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="item in menuStore.items" :key="item._id"
        class="card p-4 flex gap-3"
        :class="{ 'opacity-60': !item.available }">
        <img v-if="item.imageUrl" :src="item.imageUrl" class="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
        <div v-else class="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 text-2xl">🍽️</div>

        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="font-medium text-gray-900 text-sm">{{ item.name }}</p>
              <p v-if="item.categoryId" class="text-xs text-gray-500">{{ item.categoryId?.name }}</p>
              <p class="text-brand-600 font-semibold mt-1">₹{{ item.price }}</p>
            </div>
            <span v-if="!item.available" class="badge bg-red-100 text-red-700 text-xs">Unavailable</span>
          </div>
          <p v-if="item.description" class="text-xs text-gray-500 mt-1 line-clamp-2">{{ item.description }}</p>
          <div class="flex gap-2 mt-2">
            <button @click="openItemForm(item)" class="text-xs text-brand-600 hover:underline">Edit</button>
            <button @click="confirmDelete(item)" class="text-xs text-red-500 hover:underline">Remove</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Item Form Modal -->
    <MenuItemForm
      v-if="showItemForm"
      :item="editingItem"
      :categories="menuStore.categories"
      @save="handleSaveItem"
      @close="showItemForm = false"
    />

    <!-- Category Form Modal -->
    <div v-if="showCategoryForm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="card p-6 w-full max-w-sm mx-4">
        <h2 class="font-bold text-gray-900 mb-4">Add Category</h2>
        <input v-model="newCategoryName" class="input mb-4" placeholder="Category name" />
        <div class="flex gap-2 justify-end">
          <button @click="showCategoryForm = false" class="btn-secondary">Cancel</button>
          <button @click="handleAddCategory" class="btn-primary">Add</button>
        </div>
      </div>
    </div>

    <!-- Delete Confirm Modal -->
    <ConfirmModal
      v-if="itemToDelete"
      title="Remove Item"
      :message="`Remove '${itemToDelete.name}' from the menu?`"
      confirm-label="Remove"
      confirm-class="btn-danger"
      @confirm="handleDeleteItem"
      @close="itemToDelete = null"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useMenuStore } from '@/stores/menuStore'
import { useToast } from '@/composables/useToast'
import MenuItemForm from '@/components/MenuItemForm.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'

const menuStore = useMenuStore()
const { success, error } = useToast()

const showItemForm = ref(false)
const showCategoryForm = ref(false)
const editingItem = ref(null)
const itemToDelete = ref(null)
const newCategoryName = ref('')

onMounted(() => {
  menuStore.fetchItems()
  menuStore.fetchCategories()
})

function openItemForm(item) {
  editingItem.value = item
  showItemForm.value = true
}

async function handleSaveItem(formData) {
  try {
    if (editingItem.value) {
      await menuStore.updateItem(editingItem.value._id, formData)
      success('Item updated')
    } else {
      await menuStore.createItem(formData)
      success('Item added')
    }
    showItemForm.value = false
  } catch (err) {
    error(err.response?.data?.message || 'Failed to save item')
  }
}

async function handleAddCategory() {
  if (!newCategoryName.value.trim()) return
  try {
    await menuStore.createCategory({ name: newCategoryName.value.trim() })
    success('Category added')
    newCategoryName.value = ''
    showCategoryForm.value = false
  } catch (err) {
    error('Failed to add category')
  }
}

async function deleteCategory(id) {
  try {
    await menuStore.deleteCategory(id)
    success('Category deleted')
  } catch (err) {
    error('Failed to delete category')
  }
}

function confirmDelete(item) {
  itemToDelete.value = item
}

async function handleDeleteItem() {
  try {
    await menuStore.deleteItem(itemToDelete.value._id)
    success('Item removed from menu')
  } catch (err) {
    error('Failed to remove item')
  } finally {
    itemToDelete.value = null
  }
}
</script>
