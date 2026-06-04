import apiClient from './apiClient';

export async function fetchCollections() {
  const res = await apiClient.get('/database/collections');
  return res.data;
}

export async function fetchCollectionDocuments(collectionName, page = 1, pageSize = 50) {
  const res = await apiClient.get(`/database/collections/${collectionName}`, {
    params: { page, pageSize },
  });
  return res.data;
}
