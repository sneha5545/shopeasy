import axios from 'axios';

// Reads backend URL from client/.env (falls back to localhost:5000 during development)
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Request Interceptor: runs BEFORE every API call to automatically attach the JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('shopeasy_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default API;