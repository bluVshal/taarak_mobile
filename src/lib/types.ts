export type Tier = { id: 'silver' | 'gold' | 'platinum'; name: string; multiplier: number }
export type Profile = {
  firstName: string
  lastName: string
  email: string
  phone: string
  memberSince: string
  homeBranch: string
  card: { number: string; display: string }
  points: number
  lifetimePoints: number
  tier: Tier
  nextTier: { name: string; min: number; pointsNeeded: number } | null
  preferences: { sales: boolean; festivals: boolean }
}
export type Card = { number: string; display: string; qr: { value: string; expiresAt: string } }
export type Sale = {
  id: number
  amount_cents: number
  discount_cents: number
  redeemed_points: number
  earned_points: number
  created_at: string
  branch: string
}
export type Branch = {
  slug: string
  name: string
  address: string
  phone: string
  location: { latitude: number; longitude: number }
  hours: ([string, string] | null)[]
  open: boolean
  closesAt?: string
  opensAt?: string
  opensDay?: string | number
}
export type Offer = {
  slug: string
  title: string
  description: string
  starts_at: string
  ends_at: string
  running: boolean
}
export type Festival = { slug: string; name: string; date: string }
export type Message = { id: number; kind: string; title: string; body: string; created_at: string; read_at: string | null }
