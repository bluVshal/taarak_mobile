import { code128, drawingSVG, qrcode } from 'bwip-js/generic'
import { useMemo } from 'react'
import { View } from 'react-native'
import { SvgXml } from 'react-native-svg'

/** A barcode or QR code, drawn as vectors on white so scanners read it easily. */
export function Code({ kind, value, width, height, label }: {
  kind: 'barcode' | 'qr'
  value: string
  width: number
  height: number
  label: string
}) {
  const xml = useMemo(
    () => (kind === 'qr'
      ? qrcode({ bcid: 'qrcode', text: value, scale: 4 }, drawingSVG())
      : code128({ bcid: 'code128', text: value, scale: 2, height: 18 }, drawingSVG())),
    [kind, value],
  )
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ backgroundColor: '#fff', padding: 16, borderRadius: 12 }}>
      <SvgXml xml={xml} width={width} height={height} preserveAspectRatio={kind === 'barcode' ? 'none' : 'xMidYMid meet'} />
    </View>
  )
}
