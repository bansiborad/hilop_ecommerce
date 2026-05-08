import { create } from 'zustand';
import { getStorage, storageKeys } from '@/core/storage/mmkv';

type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
};

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  hydrated: boolean;
  setSession: (payload: { accessToken: string; refreshToken: string; user: User }) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
  hydrateFromStorage: () => void;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  hydrated: false,
  setSession: ({ accessToken, refreshToken, user }) => {
    const s = getStorage();
    s.set(storageKeys.accessToken, accessToken);
    s.set(storageKeys.refreshToken, refreshToken);
    set({ accessToken, refreshToken, user });
  },
  setTokens: (accessToken, refreshToken) => {
    const s = getStorage();
    s.set(storageKeys.accessToken, accessToken);
    s.set(storageKeys.refreshToken, refreshToken);
    set({ accessToken, refreshToken });
  },
  logout: () => {
    const s = getStorage();
    s.delete(storageKeys.accessToken);
    s.delete(storageKeys.refreshToken);
    set({ accessToken: null, refreshToken: null, user: null });
  },
  hydrateFromStorage: () => {
    const s = getStorage();
    const accessToken = s.getString(storageKeys.accessToken) ?? null;
    const refreshToken = s.getString(storageKeys.refreshToken) ?? null;
    set({ accessToken, refreshToken, hydrated: true });
  },
}));
