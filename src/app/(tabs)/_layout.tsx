import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs } from 'expo-router'
import { useEffect, type ComponentProps } from 'react'
import { Platform } from 'react-native'
import { C } from '@/components/ui'
import { setUpPush } from '@/lib/push'
import { useSession } from '@/lib/session'

type IconProps = ComponentProps<typeof Ionicons>
const icon = (name: IconProps['name']) =>
  function TabIcon({ color, size }: { color: unknown; size: number }) {
    return <Ionicons name={name} color={color as IconProps['color']} size={size} />
  }

export default function TabLayout() {
  const { token } = useSession()
  // If the member already allowed notifications, register this phone again.
  useEffect(() => {
    if (token) setUpPush(token, false).catch(() => {})
  }, [token])

  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: C.maroon, tabBarInactiveTintColor: C.muted, // The web's default bar is too short and cuts off the names.
      tabBarStyle: { backgroundColor: C.paper, ...(Platform.OS === 'web' && { height: 62 }) },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Card', tabBarIcon: icon('card') }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: icon('receipt') }} />
      <Tabs.Screen name="shops" options={{ title: 'Shops', tabBarIcon: icon('storefront') }} />
      <Tabs.Screen name="offers" options={{ title: 'Offers', tabBarIcon: icon('pricetag') }} />
      <Tabs.Screen name="me" options={{ title: 'Me', tabBarIcon: icon('person') }} />
    </Tabs>
  )
}
