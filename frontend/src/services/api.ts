import axios from 'axios';

const API_URL = 'http://localhost:8000/api/delivery';
const AUTH_URL = 'http://localhost:8000/api/delivery/auth';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                try {
                    const response = await axios.post(`${AUTH_URL}/refresh/`, { refresh: refreshToken });
                    localStorage.setItem('accessToken', response.data.access);
                    api.defaults.headers.common['Authorization'] = `Bearer ${response.data.access}`;
                    return api(originalRequest);
                } catch (refreshError) {
                    console.error("Token refresh failed", refreshError);
                    // Redirect to login or handle logout
                }
            }
        }
        return Promise.reject(error);
    }
);

export default api;
