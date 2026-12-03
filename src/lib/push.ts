import Constants, { ExecutionEnvironment } from 'expo-constants'
import * as Device from 'expo-device'
import { Platform } from 'react-native'
import { api } from './api'

export type PushState = 'on' | 'off' | 'unavailable'

// Push needs a real build of the app, linked to an Expo account. The web and
// Expo Go can't receive it, so the notification code isn't even loaded there.
const projectId: string | undefined = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId
const possible =
  Platform.OS !== 'web' && Device.isDevice && Boolean(projectId) &&
  Constants.executionEnvironment !== ExecutionEnvironment.StoreClient

/** Registers this phone for push. Asks for permission only when `ask` is true. */
export async function setUpPush(token: string, ask: boolean): Promise<PushState> {
  if (!possible) return 'unavailable'
  const N = await import('expo-notifications')
  N.setNotificationHandler({
    handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
  })
  if (Platform.OS === 'android') {
    // Android only shows the permission question once a channel exists.
    await N.setNotificationChannelAsync('default', { name: 'Points, offers and festivals', importance: N.AndroidImportance.HIGH })
  }
  let { status } = await N.getPermissionsAsync()
  if (status !== 'granted' && ask) status = (await N.requestPermissionsAsync()).status
  if (status !== 'granted') return 'off'
  const { data } = await N.getExpoPushTokenAsync({ projectId })
  await api('/me/push-token', { method: 'POST', token, body: { token: data } })
  return 'on'
}

/** Calls back when a push arrives while the app is open. Returns a stop function. */
export function onPush(callback: () => void) {
  if (!possible) return () => {}
  let stopped = false
  let stop = () => {}
  import('expo-notifications').then((N) => {
    if (stopped) return
    const sub = N.addNotificationReceivedListener(callback)
    stop = () => sub.remove()
  })
  return () => {
    stopped = true
    stop()
  }
}
