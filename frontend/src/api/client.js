import axios from 'axios';

export const TOKEN_KEY = 'draineye_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 8000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function loginUser(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data;
}

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export async function fetchRegisteredUsers() {
  const { data } = await api.get('/auth/users');
  return data.data;
}

export async function fetchReports(params = {}) {
  const { data } = await api.get('/reports', { params });
  return data.data;
}

export async function createReport(payload) {
  const { data } = await api.post('/reports', payload);
  return data.data;
}

export async function updateReport(id, payload) {
  const { data } = await api.patch(`/reports/${id}`, payload);
  return data.data;
}

export async function deleteReport(id) {
  const { data } = await api.delete(`/reports/${id}`);
  return data;
}

export async function fetchZones() {
  const { data } = await api.get('/zones');
  return data.data;
}

export async function updateZone(id, payload) {
  const { data } = await api.patch(`/zones/${id}`, payload);
  return data.data;
}

export async function recalculateZoneRisk(id) {
  const { data } = await api.post(`/zones/${id}/recalculate`);
  return data;
}

export async function fetchStats() {
  const { data } = await api.get('/stats');
  return data.data;
}

export async function fetchWeather(params = {}) {
  const { data } = await api.get('/weather', { params });
  return data.data;
}

export async function predictFloodRisk(payload) {
  const { data } = await api.post('/predict', payload);
  return data.data;
}

export default api;
