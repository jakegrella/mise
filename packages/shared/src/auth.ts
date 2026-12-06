import type { MiseApiConfig } from './config'

export type LoginCredentials = {
  email: string
  password: string
}

export type MiseUser = {
  id: number | string
  email: string
  firstName?: string | null
  lastName?: string | null
  roles?: string[] | null
}

export type LoginResult = {
  user: MiseUser
  token?: string
  exp?: number
}

type PayloadLoginResponse = {
  user: MiseUser
  token?: string
  exp?: number
  message?: string
  errors?: Array<{ message: string }>
}

function apiUrl(config: MiseApiConfig, path: string): string {
  return `${config.baseUrl.replace(/\/$/, '')}${path}`
}

/**
 * Authenticate against Payload's users collection.
 * Uses cookie-based auth by default; token is returned when available.
 */
export async function loginWithPayload(
  config: MiseApiConfig,
  credentials: LoginCredentials,
  fetchImpl: typeof fetch = fetch,
): Promise<LoginResult> {
  const response = await fetchImpl(apiUrl(config, '/api/users/login'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(credentials),
  })

  const data = (await response.json()) as PayloadLoginResponse

  if (!response.ok) {
    const message =
      data.errors?.[0]?.message || data.message || 'Unable to log in'
    throw new Error(message)
  }

  return {
    user: data.user,
    token: data.token,
    exp: data.exp,
  }
}

export async function logoutFromPayload(
  config: MiseApiConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  await fetchImpl(apiUrl(config, '/api/users/logout'), {
    method: 'POST',
    credentials: 'include',
  })
}

export async function fetchCurrentUser(
  config: MiseApiConfig,
  options: { token?: string; fetchImpl?: typeof fetch } = {},
): Promise<MiseUser | null> {
  const fetchImpl = options.fetchImpl ?? fetch
  const headers: Record<string, string> = {}

  if (options.token) {
    headers.Authorization = `JWT ${options.token}`
  }

  const response = await fetchImpl(apiUrl(config, '/api/users/me'), {
    method: 'GET',
    credentials: 'include',
    headers,
  })

  if (response.status === 401 || response.status === 403) {
    return null
  }

  if (!response.ok) {
    throw new Error('Unable to fetch current user')
  }

  const data = (await response.json()) as { user: MiseUser | null }
  return data.user ?? null
}
