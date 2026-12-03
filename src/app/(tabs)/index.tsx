import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { Code } from '@/components/Code'
import { Body, C, Heading, Muted, Panel, Screen } from '@/components/ui'
import { CopyButton, TryTheTill } from '@/components/WebHelp'
import { points } from '@/lib/format'
import { onPush } from '@/lib/push'
import type { Card, Profile } from '@/lib/types'
import { useApi } from '@/lib/useApi'

const TIER = { silver: ['#e6e8ec', '#3d4450'], gold: ['#f6dfa4', '#6a4700'], platinum: ['#2b2f3a', '#f1f4fb'] } as const
const TIER_START = { silver: 0, gold: 2000, platinum: 5000 }
const QR_SECONDS = 30

export default function CardScreen() {
  // Checked every few seconds, so a sale at the till shows up even without push.
  const me = useApi<Profile>('/me', { everyMs: 5000 })
  const { load } = me
  useEffect(() => onPush(load), [load])
  const { width } = useWindowDimensions()
  const p = me.data
  if (!p) return <Screen title="My card" error={me.error}>{!me.error && <ActivityIndicator color={C.maroon} />}</Screen>

  const start = TIER_START[p.tier.id]
  const progress = p.nextTier ? (p.lifetimePoints - start) / (p.nextTier.min - start) : 1
  const [bg, fg] = TIER[p.tier.id]
  return (
    <Screen
      title={`Namaste, ${p.firstName}`}
      onRefresh={me.refresh}
      refreshing={me.refreshing}
      error={me.error && `${me.error} This is your saved card: the barcode still works.`}
    >
      <View style={s.balance}>
        <View style={s.row}>
          <View>
            <Text style={s.points} accessibilityLiveRegion="polite">{points(p.points)}</Text>
            <Text style={s.light}>points to spend</Text>
          </View>
          <View style={[s.tier, { backgroundColor: bg }]}><Text style={{ color: fg, fontWeight: '700' }}>{p.tier.name}</Text></View>
        </View>
        <View style={s.track}><View style={[s.fill, { width: `${Math.round(progress * 100)}%` }]} /></View>
        <Text style={s.light}>
          {p.nextTier ? `${points(p.nextTier.pointsNeeded)} more points to reach ${p.nextTier.name}` : 'You are at our highest tier'}
        </Text>
      </View>
      <Panel style={s.center}>
        <Heading>Earn points</Heading>
        <Muted>Show this barcode at the till.</Muted>
        <Code kind="barcode" value={p.card.number} width={Math.min(width - 104, 340)} height={96} label="Your member barcode" />
        <Body style={{ letterSpacing: 2, fontWeight: '600' }}>{p.card.display}</Body>
      </Panel>
      <QrPanel />
      <TryTheTill cardNumber={p.card.number} />
    </Screen>
  )
}

/** The QR code for using points. It is never saved, and is replaced every 30 seconds. */
function QrPanel() {
  const { data, error, load } = useApi<Card>('/me/card', { save: false })
  const [seen, setSeen] = useState({ value: '', at: 0 })
  const [now, setNow] = useState(() => Date.now())
  const value = data?.qr.value ?? ''

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  // Timed from when the code arrived, so a wrong clock on the phone doesn't matter.
  // The till accepts a code for up to 30 seconds after the server moves on.
  useEffect(() => {
    if (value) setSeen({ value, at: Date.now() })
  }, [value])

  const left = seen.value ? Math.ceil(QR_SECONDS - (now - seen.at) / 1000) : 0
  const fresh = left > 0
  useEffect(() => {
    if (fresh) return
    load()
    const timer = setInterval(load, 4000)
    return () => clearInterval(timer)
  }, [fresh, load])

  return (
    <Panel style={s.center}>
      <Heading>Use points</Heading>
      <Muted style={{ textAlign: 'center' }}>Show this QR code to spend points. Each code works once.</Muted>
      {fresh ? (
        <>
          <Code kind="qr" value={seen.value} width={190} height={190} label="Your QR code for using points" />
          <Muted>New code in {Math.min(left, QR_SECONDS)} s</Muted>
          <CopyButton label="Copy QR code for the till" value={seen.value} />
        </>
      ) : error ? (
        <Body style={{ color: C.error, textAlign: 'center' }}>Connect to the internet to use points.</Body>
      ) : (
        <ActivityIndicator color={C.maroon} />
      )}
    </Panel>
  )
}

const s = StyleSheet.create({
  balance: { backgroundColor: C.maroon, borderRadius: 18, padding: 20, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  points: { color: C.gold, fontSize: 44, fontWeight: '800' },
  light: { color: C.goldSoft, fontSize: 15 },
  tier: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  track: { height: 8, borderRadius: 4, backgroundColor: C.dark, overflow: 'hidden' },
  fill: { height: 8, backgroundColor: C.gold },
  center: { alignItems: 'center' },
})
