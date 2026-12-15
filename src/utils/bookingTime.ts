import { useEffect, useState } from 'react'

const bookingClockFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Chihuahua',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const bookingDateFormatter = new Intl.DateTimeFormat('es-MX', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

export function getBookingClock(now = new Date()) {
  const parts = Object.fromEntries(
    bookingClockFormatter.formatToParts(now).map(({ type, value }) => [type, value])
  )

  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  }
}

export function getNextBookingDate(date: string) {
  const next = new Date(`${date}T00:00:00Z`)
  next.setUTCDate(next.getUTCDate() + 1)
  return next.toISOString().slice(0, 10)
}

export function formatBookingDate(date: string) {
  return bookingDateFormatter.format(new Date(`${date}T00:00:00Z`))
}

export function isFutureBookingSlot(
  date: string,
  time: string,
  clock = getBookingClock()
) {
  return Boolean(
    date && time &&
    (date > clock.date || (date === clock.date && time.slice(0, 5) > clock.time))
  )
}

export function useBookingClock() {
  const [clock, setClock] = useState(getBookingClock)

  useEffect(() => {
    let timer = window.setTimeout(refresh, 60_000 - (Date.now() % 60_000))

    function refresh() {
      window.clearTimeout(timer)
      const now = Date.now()
      setClock(getBookingClock(new Date(now)))
      timer = window.setTimeout(refresh, 60_000 - (now % 60_000))
    }

    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return clock
}
