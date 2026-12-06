import type { MiseApiConfig } from './config'
import {
  fetchCurrentUser,
  loginWithPayload,
  logoutFromPayload,
  type LoginCredentials,
  type LoginResult,
  type MiseUser,
} from './auth'

export type MiseApiClient = {
  config: MiseApiConfig
  login: (credentials: LoginCredentials) => Promise<LoginResult>
  logout: () => Promise<void>
  me: (token?: string) => Promise<MiseUser | null>
  fetch: (path: string, init?: RequestInit) => Promise<Response>
}

/**
 * Thin Payload REST helper shared by the Expo app (and later web dashboard).
 */
export function createMiseApiClient(
  config: MiseApiConfig,
  fetchImpl: typeof fetch = fetch,
): MiseApiClient {
  const baseUrl = config.baseUrl.replace(/\/$/, '')

  return {
    config: { baseUrl },
    login: (credentials) => loginWithPayload({ baseUrl }, credentials, fetchImpl),
    logout: () => logoutFromPayload({ baseUrl }, fetchImpl),
    me: (token) => fetchCurrentUser({ baseUrl }, { token, fetchImpl }),
    fetch: (path, init) =>
      fetchImpl(`${baseUrl}${path.startsWith('/') ? path : `/${path}`}`, {
        credentials: 'include',
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init?.headers ?? {}),
        },
      }),
  }
}
