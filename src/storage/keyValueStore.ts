import * as SecureStore from 'expo-secure-store'

/** Small secret values (tokens). Native: the iOS Keychain or Android Keystore through SecureStore. */
export const keyValueStore = {
  get: (key: string) => SecureStore.getItemAsync(key),
  set: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  remove: (key: string) => SecureStore.deleteItemAsync(key),
}
