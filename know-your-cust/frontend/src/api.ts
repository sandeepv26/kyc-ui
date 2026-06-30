import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject JWT token into requests if it exists in local storage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('kyc_token');
    if (token && config.headers) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Global response interceptor to handle session expiries
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token is invalid or expired, clean storage and redirect if needed
      localStorage.removeItem('kyc_token');
      localStorage.removeItem('kyc_user');
    }
    return Promise.reject(error);
  }
);

export default api;
export { api };
