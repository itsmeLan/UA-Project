import apiClient from './apiClient';

export async function fetchDashboardSummary() {
  const res = await apiClient.get('/dashboard/summary');
  return res.data;
}

export async function fetchSalesStats(params = {}) {
  const res = await apiClient.get('/dashboard/sales-stats', { params });
  return res.data;
}