import { ActivityIndicator, View } from 'react-native'
import { Body, C, Heading, Muted, Panel, Screen } from '@/components/ui'
import { day, fullDay, lastDay } from '@/lib/format'
import type { Festival, Offer } from '@/lib/types'
import { useApi } from '@/lib/useApi'

function OfferList({ title, offers }: { title: string; offers: Offer[] }) {
  if (offers.length === 0) return null
  return (
    <>
      <Heading>{title}</Heading>
      {offers.map((o) => (
        <Panel key={o.slug}>
          <Body style={{ fontWeight: '700' }}>{o.title}</Body>
          <Muted>{o.description}</Muted>
          <Muted style={{ color: C.green }}>
            {o.running ? `Until ${lastDay(o.ends_at)}` : `From ${day(o.starts_at)} to ${lastDay(o.ends_at)}`}
          </Muted>
        </Panel>
      ))}
    </>
  )
}

export default function Offers() {
  const offers = useApi<Offer[]>('/offers')
  const festivals = useApi<Festival[]>('/festivals')
  return (
    <Screen
      title="Offers"
      error={offers.error ?? festivals.error}
      refreshing={offers.refreshing}
      onRefresh={() => { offers.refresh(); festivals.load() }}
    >
      {!offers.data && !offers.error && <ActivityIndicator color={C.maroon} />}
      <OfferList title="On now" offers={offers.data?.filter((o) => o.running) ?? []} />
      <OfferList title="Coming soon" offers={offers.data?.filter((o) => !o.running) ?? []} />
      {festivals.data && (
        <>
          <Heading>Festivals</Heading>
          <Panel>
            {festivals.data.map((f) => (
              <View key={f.slug}><Body style={{ fontWeight: '600' }}>{f.name}</Body><Muted>{fullDay(f.date)}</Muted></View>
            ))}
          </Panel>
        </>
      )}
    </Screen>
  )
}
