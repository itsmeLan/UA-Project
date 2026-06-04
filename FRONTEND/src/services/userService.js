import apiClient from './apiClient';

export async function fetchUsers() {
  const res = await apiClient.get('/users');
  return res.data;
}

export async function createUser(userData) {
  const res = await apiClient.post('/users', userData);
  return res.data;
}

export async function updateUser(userId, userData) {
  const res = await apiClient.put(`/users/${userId}`, userData);
  return res.data;
}

export async function updateUserPassword(userId, password) {
  const res = await apiClient.patch(`/users/${userId}/password`, { password });
  return res.data;
}

export async function deleteUser(userId) {
  const res = await apiClient.delete(`/users/${userId}`);
  return res.data;
}

export async function updatePreferences(preferences) {
  const res = await apiClient.put('/users/preferences', preferences);
  return res.data;
}
