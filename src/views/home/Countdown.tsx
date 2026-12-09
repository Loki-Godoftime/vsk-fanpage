import { useEffect, useMemo, useState } from 'react'

function useCountdown(date: string, kickOff: string) {
  const target = useMemo(() => new Date(`${date}T${kickOff || '00:00'}`).getTime(), [date, kickOff])
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    // Stop ticking once it has passed — nothing left to count.
    if (target - Date.now() <= 0) return
    const id = setInterval(() => {
      const n = Date.now()
      setNow(n)
      // Stop the timer at kick-off rather than ticking on behind a static label.
      if (target - n <= 0) clearInterval(id)
    }, 1000)
    return () => clearInterval(id)
  }, [target])

  const left = target - now
  if (left <= 0) return null

  const total = Math.floor(left / 1000)
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

export function Countdown({ date, kickOff }: { date: string; kickOff: string }) {
  const left = useCountdown(date, kickOff)

  if (!left) {
    return (
      <div className="countdown countdown--live">
        <span className="countdown__kick">Kick-off</span>
      </div>
    )
  }

  const units = [
    { value: left.days, label: left.days === 1 ? 'Day' : 'Days' },
    { value: left.hours, label: 'Hrs' },
    { value: left.minutes, label: 'Min' },
    { value: left.seconds, label: 'Sec' },
  ]

  return (
    <div
      className="countdown"
      role="timer"
      aria-live="off"
      aria-label={`${left.days} days, ${left.hours} hours, ${left.minutes} minutes until kick-off`}
    >
      {units.map((u, i) => (
        <span key={u.label} className="countdown__unit">
          <b>{i === 0 ? u.value : pad(u.value)}</b>
          <small>{u.label}</small>
        </span>
      ))}
    </div>
  )
}
