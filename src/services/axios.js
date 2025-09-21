import axios from 'axios';
import AuthService from './auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Interceptor para agregar el token a cada request
api.interceptors.request.use(
  (config) => {
    const token = AuthService.getToken();
    const tokenType = AuthService.getTokenType();

    if (token && tokenType) {
      config.headers['Authorization'] = `${tokenType} ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
