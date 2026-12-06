import Constants from 'expo-constants'
import { Platform } from 'react-native'

/**
 * Payload/CMS API base URL.
 * Native: EXPO_PUBLIC_API_URL (defaults to local CMS).
 * Web: same-origin relative paths work when reverse-proxied; otherwise set EXPO_PUBLIC_API_URL.
 */
export function getApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '')
  if (fromEnv) return fromEnv

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    // Local Expo web → talk to the CMS on 3000
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:3000'
    }
  }

  // Android emulator reaches host machine loopback via 10.0.2.2
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000'
  }

  return 'http://localhost:3000'
}

export function getAppDisplayName(): string {
  return Constants.expoConfig?.name ?? 'Mise'
}
