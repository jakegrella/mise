import { Platform } from 'react-native'

export type TenantBranding = {
  /** Hostname that loaded the web app, e.g. app.acme-restaurants.com */
  host: string | null
  /** Friendly label derived from the host until Groups drive branding from the API */
  label: string
  /** True when running on a custom restaurant-group domain rather than app.mise.com */
  isWhiteLabel: boolean
}

/**
 * Resolve light-weight branding from the current web host.
 * Native builds always use the Mise brand until Group-level branding is wired up.
 *
 * Intended hosts:
 * - app.mise.com
 * - app.<restaurant-group>.com
 */
export function resolveTenantBranding(): TenantBranding {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return {
      host: null,
      label: 'Mise',
      isWhiteLabel: false,
    }
  }

  const host = window.location.hostname.toLowerCase()

  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === 'app.mise.com' ||
    host.endsWith('.mise.com')
  ) {
    return { host, label: 'Mise', isWhiteLabel: false }
  }

  const withoutAppPrefix = host.startsWith('app.') ? host.slice(4) : host
  const label = withoutAppPrefix
    .split('.')
    .slice(0, -1)
    .join(' ')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())

  return {
    host,
    label: label || host,
    isWhiteLabel: true,
  }
}
