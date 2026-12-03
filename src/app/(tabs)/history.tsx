import { ActivityIndicator, View } from 'react-native'
import { Body, C, Muted, Panel, Screen } from '@/components/ui'
import { money, points, when } from '@/lib/format'
import type { Sale } from '@/lib/types'
import { useApi } from '@/lib/useApi'

export default function History() {
  const { data, error, refresh, refreshing } = useApi<Sale[]>('/me/transactions')
  return (
    <Screen title="History" error={error} onRefresh={refresh} refreshing={refreshing}>
      {!data && !error && <ActivityIndicator color={C.maroon} />}
      {data?.length === 0 && <Body>No purchases yet.</Body>}
      {data?.map((t) => (
        <Panel key={t.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Body style={{ fontWeight: '700' }}>{money(t.amount_cents - t.discount_cents)}</Body>
            <Body style={{ color: C.green, fontWeight: '700' }}>+{points(t.earned_points)} points</Body>
          </View>
          <Muted>{t.branch} · {when(t.created_at)}</Muted>
          {t.redeemed_points > 0 && <Muted>Used {points(t.redeemed_points)} points for {money(t.discount_cents)} off</Muted>}
        </Panel>
      ))}
    </Screen>
  )
}
