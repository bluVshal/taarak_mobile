import { useState } from 'react'
import { Body, Button, Muted, Panel, Screen } from '@/components/ui'
import { useSession } from '@/lib/session'

export default function SignIn() {
  const { signIn, ended } = useSession()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const start = async () => {
    setBusy(true)
    setError(null)
    try {
      await signIn()
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <Screen title="Taarak Rewards" error={error}>
      {ended && <Panel><Body>Your demo card was cleared in the nightly reset. Get a new one to carry on.</Body></Panel>}
      <Panel>
        <Body>Indian clothing and jewellery, with roots in Gujarat and four shops in Mauritius. Your loyalty card lives in this app.</Body>
        <Muted>You get a made-up member with some past purchases. No real details needed.</Muted>
      </Panel>
      <Button label={busy ? 'Getting your card…' : 'Get a demo card'} onPress={start} disabled={busy} />
    </Screen>
  )
}
