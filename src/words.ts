const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const YEAR = 365.25 * DAY

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

/** "1.29 seconds", "7 min 55 s", "4 h 8 min", "1 day 3 min", "4 years 90 days". */
export function span(ms: number) {
  if (ms < MINUTE) return `${(ms / SECOND).toFixed(ms < 10 * SECOND ? 2 : 0)} seconds`
  if (ms < HOUR) return `${Math.floor(ms / MINUTE)} min ${Math.floor((ms % MINUTE) / SECOND)} s`
  if (ms < DAY) return `${Math.floor(ms / HOUR)} h ${Math.floor((ms % HOUR) / MINUTE)} min`
  if (ms < YEAR) {
    const hours = Math.floor((ms % DAY) / HOUR)
    return `${plural(Math.floor(ms / DAY), 'day')} ${hours ? `${hours} h` : `${Math.floor((ms % DAY) / MINUTE)} min`}`
  }
  return `${plural(Math.floor(ms / YEAR), 'year')} ${plural(Math.floor((ms % YEAR) / DAY), 'day')}`
}

const two = (value: number) => String(Math.floor(value)).padStart(2, '0')

/** A countdown: "7:55", "4:08:12", "1 day 0:03:07". */
export function clock(ms: number) {
  const left = Math.max(0, ms)
  if (left > YEAR) return span(left)
  const days = Math.floor(left / DAY)
  const hours = Math.floor((left % DAY) / HOUR)
  const tail = `${two((left % MINUTE) / SECOND)}`
  const minutes = (left % HOUR) / MINUTE
  if (days) return `${plural(days, 'day')} ${hours}:${two(minutes)}:${tail}`
  return hours ? `${hours}:${two(minutes)}:${tail}` : `${Math.floor(minutes)}:${tail}`
}

const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })
const seconds = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' })
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' })
const month = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })

/** "at 14:32", "on Tuesday at 14:32", "on 3 January at 14:32", "in June 2035". */
export function moment(ms: number, now: number, exact = false) {
  const away = Math.abs(ms - now)
  if (away > 300 * DAY) return `in ${month.format(ms)}`
  const at = `at ${(exact ? seconds : time).format(ms)}`
  if (new Date(ms).toDateString() === new Date(now).toDateString()) return at
  return away < 6 * DAY ? `on ${weekday.format(ms)} ${at}` : `on ${date.format(ms)} ${at}`
}

const whole = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 })

export const kilometres = (km: number) => (km > 1e12 ? `${(km / 1e12).toFixed(1)} trillion km` : `${whole.format(km)} km`)
