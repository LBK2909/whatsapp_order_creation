<template>
  <div class="p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Customers</h1>
      <p class="text-gray-500 text-sm mt-1">All customers who have ordered via WhatsApp</p>
    </div>

    <div class="card">
      <div v-if="customerStore.loading" class="p-8 text-center text-gray-400">Loading...</div>
      <div v-else-if="!customerStore.customers.length" class="p-8 text-center text-gray-400">No customers yet.</div>

      <table v-else class="w-full text-sm">
        <thead>
          <tr class="border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
            <th class="px-4 py-3">Customer</th>
            <th class="px-4 py-3">Phone</th>
            <th class="px-4 py-3">Orders</th>
            <th class="px-4 py-3">Total Spent</th>
            <th class="px-4 py-3">Joined</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="c in customerStore.customers" :key="c._id"
            @click="$router.push(`/customers/${c._id}`)"
            class="hover:bg-gray-50 cursor-pointer transition-colors">
            <td class="px-4 py-3">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold text-xs">
                  {{ c.name?.charAt(0).toUpperCase() }}
                </div>
                <span class="font-medium text-gray-900">{{ c.name }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ c.phone ?? c.waId }}</td>
            <td class="px-4 py-3 text-gray-900 font-medium">{{ c.totalOrders }}</td>
            <td class="px-4 py-3 text-gray-900 font-medium">₹{{ c.totalSpent?.toFixed(2) }}</td>
            <td class="px-4 py-3 text-gray-500">{{ formatDate(c.createdAt) }}</td>
          </tr>
        </tbody>
      </table>

      <PaginationBar
        v-if="customerStore.pagination"
        :pagination="customerStore.pagination"
        @page-change="(p) => customerStore.fetchCustomers({ page: p })"
        class="border-t border-gray-200"
      />
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useCustomerStore } from '@/stores/customerStore'
import PaginationBar from '@/components/PaginationBar.vue'

const customerStore = useCustomerStore()

onMounted(() => customerStore.fetchCustomers())

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
</script>
