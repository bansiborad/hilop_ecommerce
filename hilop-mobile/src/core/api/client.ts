import axios from 'axios';
import { useAuthStore } from '@/core/store/authStore';
import { getStorage, storageKeys } from '@/core/storage/mmkv';

const baseURL = __DEV__
  ? 'http://10.0.2.2:4000/api/v1'
  : (process.env.API_URL ?? 'https://api.hilop.com/api/v1');

export const api = axios.create({
  baseURL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token =
    useAuthStore.getState().accessToken ?? getStorage().getString(storageKeys.accessToken);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const guest = getStorage().getString(storageKeys.guestId);
  if (guest && !token) {
    config.headers['x-guest-id'] = guest;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh =
        useAuthStore.getState().refreshToken ?? getStorage().getString(storageKeys.refreshToken);
      if (refresh) {
        try {
          const { data } = await axios.post(`${baseURL}/auth/refresh`, { refreshToken: refresh });
          const at = data.data.accessToken as string;
          const rt = data.data.refreshToken as string;
          useAuthStore.getState().setTokens(at, rt);
          getStorage().set(storageKeys.accessToken, at);
          getStorage().set(storageKeys.refreshToken, rt);
          original.headers.Authorization = `Bearer ${at}`;
          return api(original);
        } catch {
          useAuthStore.getState().logout();
          getStorage().delete(storageKeys.accessToken);
          getStorage().delete(storageKeys.refreshToken);
        }
      }
    }
    return Promise.reject(err);
  },
);
