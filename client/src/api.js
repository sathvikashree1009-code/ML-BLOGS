import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

export const getToken = () => localStorage.getItem('token') || sessionStorage.getItem('token') || null;

export const clearTokens = () => {
  localStorage.removeItem('token');
  sessionStorage.removeItem('token');
};

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
