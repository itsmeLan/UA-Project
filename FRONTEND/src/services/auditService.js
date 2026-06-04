import apiClient from './apiClient';

/**
 * @param {Object} params
 * @param {number} [params.page]
 * @param {number} [params.pageSize]
 * @param {string} [params.userId]
 * @param {string} [params.action]
 * @param {string} [params.resourceType]
 * @param {string} [params.resourceId]
 * @param {string} [params.startDate] - ISO date string
 * @param {string} [params.endDate] - ISO date string
 */
export async function fetchAuditLogs(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.page != null) searchParams.set('page', params.page);
  if (params.pageSize != null) searchParams.set('pageSize', params.pageSize);
  if (params.userId) searchParams.set('userId', params.userId);
  if (params.action) searchParams.set('action', params.action);
  if (params.resourceType) searchParams.set('resourceType', params.resourceType);
  if (params.resourceId) searchParams.set('resourceId', params.resourceId);
  if (params.startDate) searchParams.set('startDate', params.startDate);
  if (params.endDate) searchParams.set('endDate', params.endDate);

  const url = searchParams.toString() ? `/audit?${searchParams.toString()}` : '/audit';
  const res = await apiClient.get(url);
  return res.data;
}

export async function fetchAuditLogById(id) {
  const res = await apiClient.get(`/audit/${id}`);
  return res.data;
}
