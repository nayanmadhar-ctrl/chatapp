import axios from 'axios';

export const STORAGE_KEY = 'instaclone_token';
export const USER_KEY = 'instaclone_user';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 60000,
});

function getStoredToken() {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem(STORAGE_KEY);
  if (!token || token === 'undefined' || token === 'null') return null;
  return token;
}

// Synchronously initialize default Authorization header on import
const initialToken = getStoredToken();
if (initialToken) {
  client.defaults.headers.common.Authorization = `Bearer ${initialToken}`;
}

// Request interceptor to ensure current token is always attached to every outgoing request
client.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle expired/invalid tokens
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      // Only auto-logout if it's not a login or register request (e.g. invalid credentials)
      if (!url.includes('/api/auth/login') && !url.includes('/api/auth/register')) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(USER_KEY);
        delete client.defaults.headers.common.Authorization;
        window.dispatchEvent(new CustomEvent('auth:logout'));
      }
    }
    return Promise.reject(error);
  }
);

export function setAuthToken(token) {
  if (token) {
    client.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common.Authorization;
  }
}

export default client;

