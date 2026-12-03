import { ActivityIndicator, Image, Linking, Platform, View, type ImageSourcePropType } from 'react-native'
import { Body, Button, C, Heading, Muted, Panel, Screen } from '@/components/ui'
import { DAYS } from '@/lib/format'
import type { Branch } from '@/lib/types'
import { useApi } from '@/lib/useApi'

const PICTURES: Record<string, ImageSourcePropType> = {
  'port-louis': require('../../../assets/branches/port-louis.png'),
  'rose-hill': require('../../../assets/branches/rose-hill.png'),
  curepipe: require('../../../assets/branches/curepipe.png'),
  goodlands: require('../../../assets/branches/goodlands.png'),
}

function status(b: Branch) {
  if (b.open) return `Open until ${b.closesAt}`
  return `Closed. Opens ${typeof b.opensDay === 'number' ? DAYS[b.opensDay] : b.opensDay} at ${b.opensAt}`
}

/** Opens the maps app at the town centre: the shop itself is fictional. */
function directions({ location: { latitude, longitude }, name }: Branch) {
  const at = `${latitude},${longitude}`
  const web = `https://www.google.com/maps/search/?api=1&query=${at}`
  const url = Platform.OS === 'android' ? `geo:${at}?q=${at}`
    : Platform.OS === 'ios' ? `https://maps.apple.com/?ll=${at}&q=${encodeURIComponent(name)}` : web
  Linking.openURL(url).catch(() => Linking.openURL(web))
}

export default function Shops() {
  const { data, error, refresh, refreshing } = useApi<Branch[]>('/branches')
  return (
    <Screen title="Our shops" error={error} onRefresh={refresh} refreshing={refreshing}>
      {!data && !error && <ActivityIndicator color={C.maroon} />}
      {data?.map((b) => (
        <Panel key={b.slug} style={{ padding: 0, overflow: 'hidden' }}>
          <View style={{ width: '100%', aspectRatio: 1.6 }}>
            <Image source={PICTURES[b.slug]} style={{ width: '100%', height: '100%' }} accessibilityLabel={`Drawing of the ${b.name} shop`} />
          </View>
          <View style={{ padding: 16, gap: 4 }}>
            <Heading>{b.name}</Heading>
            <Body>{b.address}</Body>
            <Body style={{ color: b.open ? C.green : C.muted, fontWeight: '600' }}>{status(b)}</Body>
            {[1, 2, 3, 4, 5, 6, 0].map((d) => {
              const hours = b.hours[d]
              return <Muted key={d}>{DAYS[d]}: {hours ? `${hours[0]} to ${hours[1]}` : 'closed'}</Muted>
            })}
            <Muted>{b.phone} (made up)</Muted>
            <View style={{ marginTop: 8 }}><Button quiet label="Directions" onPress={() => directions(b)} /></View>
          </View>
        </Panel>
      ))}
    </Screen>
  )
}
