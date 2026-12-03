import { createContext, use, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { api } from './api'
import { clearCache, loadToken, saveToken } from './storage'

type Session = {
  token: string | null
  loading: boolean
  ended: boolean
  signIn: () => Promise<void>
  signOut: (ended?: boolean) => Promise<void>
}
const Context = createContext<Session | null>(null)

export function useSession() {
  const value = use(Context)
  if (!value) throw new Error('useSession needs a SessionProvider')
  return value
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [ended, setEnded] = useState(false)

  useEffect(() => {
    loadToken().then(setToken).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const signIn = useCallback(async () => {
    const { token } = await api<{ token: string }>('/auth/demo', { method: 'POST', body: { role: 'member' } })
    await clearCache()
    await saveToken(token)
    setEnded(false)
    setToken(token)
  }, [])

  // `ended` is true when the nightly reset removed this demo member.
  const signOut = useCallback(async (wasEnded = false) => {
    setToken(null)
    setEnded(wasEnded)
    await saveToken(null)
    await clearCache()
  }, [])

  const value = useMemo(() => ({ token, loading, ended, signIn, signOut }), [token, loading, ended, signIn, signOut])
  return <Context value={value}>{children}</Context>
}
