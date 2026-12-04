import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Firebase ID Token
axiosClient.interceptors.request.use(
  async (config) => {
    try {
      if (!config.headers.Authorization) {
        let token = null;
        if (typeof window !== 'undefined' && window.__getFirebaseToken) {
          token = await window.__getFirebaseToken();
        }
        if (!token && typeof localStorage !== 'undefined') {
          token = localStorage.getItem('skillswap_token');
        }

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (err) {
      console.warn('Could not attach token:', err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle suspended accounts or session errors
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403 && error.response?.data?.isBanned) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('account_banned', { detail: error.response.data }));
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
