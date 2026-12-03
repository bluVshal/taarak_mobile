import { useFocusEffect } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { api, ApiError } from './api'
import { useSession } from './session'
import { readCache, writeCache } from './storage'

/**
 * Loads data when the screen opens, when the app comes back to the front, and
 * every `everyMs` while the screen is showing. Saved data shows first, unless
 * `save` is false.
 */
export function useApi<T>(path: string, { everyMs, save = true }: { everyMs?: number; save?: boolean } = {}) {
  const { token, signOut } = useSession()
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const tokenRef = useRef(token)
  useEffect(() => { tokenRef.current = token }, [token])

  const load = useCallback(async () => {
    if (!token) return
    try {
      const fresh = await api<T>(path, { token })
      if (tokenRef.current !== token) return // signed out while waiting
      setData(fresh)
      setError(null)
      if (save) writeCache(path, fresh)
    } catch (e) {
      if (tokenRef.current !== token) return
      if (e instanceof ApiError && e.status === 401) signOut(true)
      else setError((e as Error).message)
    }
  }, [path, token, signOut, save])

  useFocusEffect(useCallback(() => {
    let showing = true
    if (save) readCache<T>(path).then((saved) => { if (showing && saved) setData((d) => d ?? saved) })
    load()
    const timer = everyMs ? setInterval(() => { if (AppState.currentState === 'active') load() }, everyMs) : null
    const sub = AppState.addEventListener('change', (state) => { if (state === 'active') load() })
    return () => {
      showing = false
      if (timer) clearInterval(timer)
      sub.remove()
    }
  }, [load, path, everyMs, save]))

  const refresh = useCallback(async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }, [load])

  return { data, setData, error, load, refresh, refreshing }
}
