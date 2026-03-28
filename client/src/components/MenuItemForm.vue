<template>
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div class="card p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
      <h2 class="font-bold text-gray-900 mb-4">{{ item ? 'Edit Item' : 'Add Menu Item' }}</h2>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Name *</label>
          <input v-model="form.name" class="input" placeholder="Margherita Pizza" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
          <input v-model.number="form.price" type="number" min="0" step="0.01" class="input" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select v-model="form.categoryId" class="input">
            <option value="">No category</option>
            <option v-for="cat in categories" :key="cat._id" :value="cat._id">{{ cat.name }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea v-model="form.description" class="input h-20 resize-none" placeholder="Brief description..." />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
          <input v-model="form.imageUrl" type="url" class="input" placeholder="https://..." />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
          <input v-model.number="form.sortOrder" type="number" min="0" class="input" />
        </div>
        <label class="flex items-center gap-2 cursor-pointer">
          <input v-model="form.available" type="checkbox" class="rounded text-brand-600" />
          <span class="text-sm font-medium text-gray-700">Available</span>
        </label>

        <div class="flex gap-2 justify-end pt-2">
          <button type="button" @click="$emit('close')" class="btn-secondary">Cancel</button>
          <button type="submit" class="btn-primary">{{ item ? 'Update' : 'Add Item' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  item: { type: Object, default: null },
  categories: { type: Array, default: () => [] }
})
const emit = defineEmits(['save', 'close'])

const form = ref({
  name: '',
  price: 0,
  categoryId: '',
  description: '',
  imageUrl: '',
  sortOrder: 0,
  available: true
})

onMounted(() => {
  if (props.item) {
    Object.assign(form.value, {
      name: props.item.name,
      price: props.item.price,
      categoryId: props.item.categoryId?._id ?? props.item.categoryId ?? '',
      description: props.item.description ?? '',
      imageUrl: props.item.imageUrl ?? '',
      sortOrder: props.item.sortOrder ?? 0,
      available: props.item.available ?? true
    })
  }
})

function handleSubmit() {
  const payload = {
    ...form.value,
    categoryId: form.value.categoryId || null,
    imageUrl: form.value.imageUrl || null
  }
  emit('save', payload)
}
</script>
