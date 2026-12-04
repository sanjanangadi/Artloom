// services/api.js
// Axios instance - base URL points to backend

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// Attach token from localStorage before every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('artloom_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
