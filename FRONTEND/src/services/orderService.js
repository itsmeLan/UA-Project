import apiClient from './apiClient';

export async function fetchOrders({ page = 1, pageSize = 20, status, channel, startDate, endDate } = {}) {
  const res = await apiClient.get('/orders', {
    params: { page, pageSize, status, channel, startDate, endDate },
  });
  return res.data;
}

export async function fetchOrderById(orderId) {
  const res = await apiClient.get(`/orders/${orderId}`);
  return res.data;
}

export async function createOrder(orderData) {
  const res = await apiClient.post('/orders', orderData);
  return res.data;
}

export async function updateOrderStatus(orderId, status) {
  const res = await apiClient.patch(`/orders/${orderId}/status`, { status });
  return res.data;
}

