import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshRequest;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      refreshRequest ??= axios.post('http://localhost:5000/refresh', {}, { withCredentials: true })
        .finally(() => { refreshRequest = null; });
      const response = await refreshRequest;
      localStorage.setItem('token', response.data.token);
      window.dispatchEvent(new CustomEvent('auth:token-refreshed', { detail: response.data.token }));
      originalRequest.headers.Authorization = `Bearer ${response.data.token}`;
      return api(originalRequest);
    } catch (refreshError) {
      window.dispatchEvent(new Event('auth:expired'));
      return Promise.reject(refreshError);
    }
  },
);

export default api;
