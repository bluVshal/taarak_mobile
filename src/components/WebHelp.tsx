import { useState } from 'react'
import { Linking, Platform } from 'react-native'
import { Body, Button, Heading, Muted, Panel } from './ui'

const TILL_URL = process.env.EXPO_PUBLIC_TILL_URL || 'https://taarak-front.vercel.app'

/** Web only: lets a visitor play the customer and the cashier on one computer. */
export function TryTheTill({ cardNumber }: { cardNumber: string }) {
  if (Platform.OS !== 'web') return null
  return (
    <Panel style={{ gap: 10 }}>
      <Heading>Try it with the till</Heading>
      <Body>Copy your card number, open the till, choose a shop and paste the number. Your points here update after the sale.</Body>
      <CopyButton label="Copy card number" value={cardNumber} />
      <Button label="Open the till" onPress={() => Linking.openURL(TILL_URL)} />
    </Panel>
  )
}

/** Web only: stands in for scanning, so a QR code can be pasted into the till. */
export function CopyButton({ label, value }: { label: string; value: string }) {
  const [result, setResult] = useState<string | null>(null)
  if (Platform.OS !== 'web') return null
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setResult('Copied')
    } catch {
      setResult('Your browser did not allow copying.')
    }
    setTimeout(() => setResult(null), 2500)
  }
  return (
    <>
      <Button quiet label={label} onPress={copy} />
      {result && <Muted>{result}</Muted>}
    </>
  )
}
