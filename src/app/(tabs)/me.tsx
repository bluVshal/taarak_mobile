import { useEffect, useState } from 'react'
import { ActivityIndicator, Switch, View } from 'react-native'
import { Body, Button, C, Heading, Muted, Panel, Screen } from '@/components/ui'
import { api } from '@/lib/api'
import { fullDay, when } from '@/lib/format'
import { setUpPush, type PushState } from '@/lib/push'
import { useSession } from '@/lib/session'
import type { Message, Profile } from '@/lib/types'
import { useApi } from '@/lib/useApi'

export default function Me() {
  const { token, signOut } = useSession()
  const me = useApi<Profile>('/me')
  const inbox = useApi<Message[]>('/me/notifications')
  const [push, setPush] = useState<PushState | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)

  useEffect(() => {
    if (token) setUpPush(token, false).then(setPush).catch(() => setPush('off'))
  }, [token])

  const hasUnread = inbox.data?.some((m) => !m.read_at)
  useEffect(() => {
    if (hasUnread && token) api('/me/notifications/read', { method: 'POST', token }).catch(() => {})
  }, [hasUnread, token])

  const run = async (work: () => Promise<void>) => {
    setProblem(null)
    setNote(null)
    try {
      await work()
    } catch (e) {
      setProblem((e as Error).message)
    }
  }

  const setPreference = (key: 'sales' | 'festivals', value: boolean) => run(async () => {
    const preferences = await api<Profile['preferences']>('/me/preferences', { method: 'PATCH', token, body: { [key]: value } })
    me.setData((p) => p && { ...p, preferences })
  })
  const turnOn = () => run(async () => {
    if (!token) return
    const state = await setUpPush(token, true)
    setPush(state)
    if (state === 'off') setNote('Notifications are blocked. You can allow them in your phone’s settings.')
  })
  const test = () => run(async () => {
    await api('/me/test-notification', { method: 'POST', token })
    await inbox.load()
    setNote(push === 'on' ? 'Sent. It should appear on your phone in a moment.' : 'Sent to your messages below.')
  })

  const p = me.data
  return (
    <Screen
      title="Me"
      error={problem ?? me.error ?? inbox.error}
      refreshing={me.refreshing}
      onRefresh={() => { me.refresh(); inbox.load() }}
    >
      {!p && !me.error && <ActivityIndicator color={C.maroon} />}
      {p && (
        <>
          <Panel>
            <Heading>{p.firstName} {p.lastName}</Heading>
            <Body>{p.email}</Body>
            <Body>{p.phone}</Body>
            <Muted>Member since {fullDay(p.memberSince)}</Muted>
            <Muted>Home shop: {p.homeBranch}</Muted>
          </Panel>
          <Panel style={{ gap: 12 }}>
            <Heading>Notifications</Heading>
            {(['sales', 'festivals'] as const).map((key) => {
              const label = key === 'sales' ? 'Sales and discounts' : 'Indian festivals'
              return (
                <View key={key} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Body>{label}</Body>
                  <Switch
                    accessibilityLabel={label}
                    value={p.preferences[key]}
                    onValueChange={(v) => setPreference(key, v)}
                    trackColor={{ true: C.maroon, false: '#cbbfb0' }}
                    thumbColor="#fff"
                  />
                </View>
              )
            })}
            {push === 'off' && <Button label="Allow notifications on this phone" onPress={turnOn} />}
            {push === 'unavailable' && <Muted>This version can’t receive phone notifications. Messages still arrive below.</Muted>}
            <Button quiet label="Send me a test notification" onPress={test} />
            {note && <Muted style={{ color: C.green }}>{note}</Muted>}
          </Panel>
        </>
      )}
      <Heading>Messages</Heading>
      {inbox.data?.map((m) => (
        <Panel key={m.id} style={!m.read_at && { borderColor: C.gold, borderWidth: 2 }}>
          <Body style={{ fontWeight: '700' }}>{m.title}</Body>
          <Body>{m.body}</Body>
          <Muted>{when(m.created_at)}</Muted>
        </Panel>
      ))}
      <Button quiet label="Sign out" onPress={() => signOut()} />
    </Screen>
  )
}
