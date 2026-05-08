import { MMKV } from 'react-native-mmkv';

let _storage: MMKV | null = null;

export function getStorage(): MMKV {
  if (!_storage) {
    _storage = new MMKV({ id: 'hilop-secure-store' });
  }
  return _storage;
}

export const storageKeys = {
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
  guestId: 'guestId',
  searchHistory: 'searchHistory',
} as const;
