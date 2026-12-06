import { Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'

import { useAuth } from '@/lib/auth'
import { resolveTenantBranding } from '@/lib/tenant'

export default function HomeScreen() {
  const { user, logout } = useAuth()
  const branding = resolveTenantBranding()
  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email

  async function onLogout() {
    await logout()
    router.replace('/login')
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.brand}>{branding.label}</Text>
      <Text style={styles.heading}>Welcome{displayName ? `, ${displayName}` : ''}</Text>
      <Text style={styles.body}>
        This is your employee dashboard. Plans and knowledge documents will show up here
        next.
      </Text>

      <Pressable
        accessibilityRole="button"
        onPress={onLogout}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonLabel}>Sign out</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f7f5f2',
    padding: 24,
    paddingTop: 64,
    gap: 12,
  },
  brand: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  heading: {
    fontSize: 28,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#5c574f',
    maxWidth: 480,
  },
  button: {
    marginTop: 24,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#d9d3c8',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
  },
})
