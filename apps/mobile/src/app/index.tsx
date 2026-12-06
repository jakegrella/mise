import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { Redirect } from 'expo-router'

import { useAuth } from '@/lib/auth'

export default function Index() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1a1a1a" />
      </View>
    )
  }

  if (user) {
    return <Redirect href="/(app)" />
  }

  return <Redirect href="/login" />
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f7f5f2',
  },
})
