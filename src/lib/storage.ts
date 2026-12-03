import AsyncStorage from '@react-native-async-storage/async-storage'
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

// The sign-in token goes in the phone's secure storage (the web has none).
const TOKEN = 'taarak.token'
export const loadToken = () => (Platform.OS === 'web' ? AsyncStorage.getItem(TOKEN) : SecureStore.getItemAsync(TOKEN))
export async function saveToken(token: string | null) {
  if (Platform.OS === 'web') await (token ? AsyncStorage.setItem(TOKEN, token) : AsyncStorage.removeItem(TOKEN))
  else await (token ? SecureStore.setItemAsync(TOKEN, token) : SecureStore.deleteItemAsync(TOKEN))
}

// The last answer to each request, so the app still shows something offline.
const CACHE = 'taarak.cache:'
export async function readCache<T>(path: string): Promise<T | null> {
  try {
    const text = await AsyncStorage.getItem(CACHE + path)
    return text ? (JSON.parse(text) as T) : null
  } catch {
    return null
  }
}
export const writeCache = (path: string, data: unknown) =>
  AsyncStorage.setItem(CACHE + path, JSON.stringify(data)).catch(() => {})
export async function clearCache() {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(CACHE))
  await Promise.all(keys.map((k) => AsyncStorage.removeItem(k)))
}
