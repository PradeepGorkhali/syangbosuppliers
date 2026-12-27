import axios from 'axios';

const configuredApiUrl = (import.meta.env.VITE_API_URL || '/api').trim();
export const API_BASE_URL = configuredApiUrl.replace(/\/$/, '');
export const BACKEND_URL =
  API_BASE_URL === '/api'
    ? ''
    : API_BASE_URL.replace(/\/api$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
}
