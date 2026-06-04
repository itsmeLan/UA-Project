import apiClient from './apiClient'

export async function fetchInventory({ page = 1, pageSize = 5000, lowStockOnly = false } = {}) {
  const res = await apiClient.get('/inventory', {
    params: { page, pageSize, lowStockOnly },
  })
  return res.data
}

export async function adjustInventory(data) {
  const res = await apiClient.post('/inventory/adjust', data)
  return res.data
}

export async function deleteInventory(inventoryId) {
  const res = await apiClient.delete(`/inventory/${inventoryId}`)
  return res.data
}


