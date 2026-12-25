import { useEffect, useState } from 'react'
import { isOpen, timeLeft } from '../lib/calendar.js'
import { now } from '../lib/debug.js'

/** Ticks once a second. `children` replaces the clock once the day has come. */
export default function Countdown({ year, children }) {
  const [time, setTime] = useState(now)
  useEffect(() => {
    const t = setInterval(() => setTime(now()), 1000)
    return () => clearInterval(t)
  }, [])
  if (isOpen(year, time)) return children
  const left = timeLeft(year, time)
  return (
    <dl className="countdown" aria-label={`${left.days} days, ${left.hours} hours and ${left.minutes} minutes until December 25`}>
      {Object.entries(left).map(([unit, n]) => (
        <div key={unit}>
          <dd>{String(n).padStart(2, '0')}</dd>
          <dt>{unit}</dt>
        </div>
      ))}
    </dl>
  )
}
