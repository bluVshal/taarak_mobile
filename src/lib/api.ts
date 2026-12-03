import Constants from 'expo-constants'
import { Platform } from 'react-native'

// In development the API runs on the same computer as Expo, so use its address.
function devUrl() {
  const host = Platform.OS === 'web' ? 'localhost' : Constants.expoConfig?.hostUri?.split(':')[0]
  return `http://${host ?? 'localhost'}:4100`
}
const BASE = process.env.EXPO_PUBLIC_API_URL || devUrl()
const OFFLINE = 'We can’t reach Taarak Rewards. Check your connection and try again.'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, opts: { method?: string; body?: unknown; token?: string | null } = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), 12_000)
  try {
    const res = await fetch(`${BASE}/api${path}`, {
      method: opts.method ?? 'GET',
      headers,
      signal: abort.signal,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) throw new ApiError(res.status, data?.error ?? OFFLINE)
    return data as T
  } catch (e) {
    throw e instanceof ApiError ? e : new ApiError(0, OFFLINE)
  } finally {
    clearTimeout(timer)
  }
}
