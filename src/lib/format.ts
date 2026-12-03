const TZ = 'Indian/Mauritius'

export const points = (n: number) => String(Math.trunc(n)).replace(/\B(?=(\d{3})+$)/g, ',')
export const money = (cents: number) =>
  `Rs ${points(cents / 100)}${cents % 100 ? '.' + String(cents % 100).padStart(2, '0') : ''}`

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const when = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
export const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { timeZone: TZ, day: 'numeric', month: 'long' })
/** Offers end at midnight, so the last day is the one just before. */
export const lastDay = (iso: string) => day(new Date(new Date(iso).getTime() - 1).toISOString())
export const fullDay = (date: string) =>
  new Date(`${date}T12:00:00+04:00`).toLocaleDateString('en-GB', {
    timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
