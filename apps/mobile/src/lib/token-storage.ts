import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'

const TOKEN_KEY = 'mise.auth.token'

export async function saveAuthToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    // Web relies on Payload httpOnly cookies via credentials: 'include'.
    // Keep the JWT as a sessionStorage fallback for Authorization headers.
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(TOKEN_KEY, token)
    }
    return
  }

  await SecureStore.setItemAsync(TOKEN_KEY, token)
}

export async function loadAuthToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof sessionStorage === 'undefined') return null
    return sessionStorage.getItem(TOKEN_KEY)
  }

  return SecureStore.getItemAsync(TOKEN_KEY)
}

export async function clearAuthToken(): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(TOKEN_KEY)
    }
    return
  }

  await SecureStore.deleteItemAsync(TOKEN_KEY)
}
