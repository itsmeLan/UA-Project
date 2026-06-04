import apiClient from './apiClient'

export async function fetchProducts({ page = 1, pageSize = 5000, search = '' } = {}) {
  const res = await apiClient.get('/products', {
    params: { page, pageSize, search },
  })
  return res.data
}

export async function fetchProductById(productId) {
  const res = await apiClient.get(`/products/${productId}`)
  return res.data
}

export async function createProduct(productData) {
  const res = await apiClient.post('/products', productData)
  return res.data
}

export async function updateProduct(productId, productData) {
  const res = await apiClient.put(`/products/${productId}`, productData)
  return res.data
}

export async function archiveProduct(productId) {
  const res = await apiClient.patch(`/products/${productId}/archive`)
  return res.data
}

export async function deleteProduct(productId) {
  const res = await apiClient.delete(`/products/${productId}`)
  return res.data
}


