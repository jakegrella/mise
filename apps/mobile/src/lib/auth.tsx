import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  createMiseApiClient,
  type LoginCredentials,
  type MiseUser,
} from '@mise/shared'

import { getApiBaseUrl } from './config'
import { clearAuthToken, loadAuthToken, saveAuthToken } from './token-storage'

type AuthState = {
  user: MiseUser | null
  token: string | null
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MiseUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const api = useMemo(
    () => createMiseApiClient({ baseUrl: getApiBaseUrl() }),
    [],
  )

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      try {
        const stored = await loadAuthToken()
        const me = await api.me(stored ?? undefined)
        if (cancelled) return
        setUser(me)
        setToken(stored)
      } catch {
        if (!cancelled) {
          setUser(null)
          setToken(null)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void bootstrap()
    return () => {
      cancelled = true
    }
  }, [api])

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const result = await api.login(credentials)
      if (result.token) {
        await saveAuthToken(result.token)
        setToken(result.token)
      }
      setUser(result.user)
    },
    [api],
  )

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } finally {
      await clearAuthToken()
      setUser(null)
      setToken(null)
    }
  }, [api])

  const value = useMemo(
    () => ({ user, token, isLoading, login, logout }),
    [user, token, isLoading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
