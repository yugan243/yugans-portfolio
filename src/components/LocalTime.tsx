import { useEffect, useState } from 'react'

function format(timeZone: string) {
  const now = new Date()
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now)
  const offset =
    new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' })
      .formatToParts(now)
      .find((p) => p.type === 'timeZoneName')?.value ?? ''
  return { time, offset }
}

export default function LocalTime({ timeZone }: { timeZone: string }) {
  const [v, setV] = useState(() => format(timeZone))
  useEffect(() => {
    const id = setInterval(() => setV(format(timeZone)), 10_000)
    return () => clearInterval(id)
  }, [timeZone])
  return (
    <span className="local-time">
      {v.time} {v.offset}
      <span className="muted">Local time</span>
    </span>
  )
}
