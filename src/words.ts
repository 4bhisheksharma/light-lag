const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
export const YEAR = 365.25 * DAY

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`
const whole = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 })

/** "0.0014 seconds", "1.29 seconds", "7 min 55 s", "4 h 8 min", "1 day 3 min", "4.2 years", "26,700 years", "2.5 million years". */
export function span(ms: number) {
  if (ms < SECOND / 10) return `${Number((ms / SECOND).toPrecision(2))} seconds`
  if (ms < MINUTE) return `${(ms / SECOND).toFixed(ms < 10 * SECOND ? 2 : 0)} seconds`
  if (ms < HOUR) return `${Math.floor(ms / MINUTE)} min ${Math.floor((ms % MINUTE) / SECOND)} s`
  if (ms < DAY) return `${Math.floor(ms / HOUR)} h ${Math.floor((ms % HOUR) / MINUTE)} min`
  if (ms < YEAR) {
    const hours = Math.floor((ms % DAY) / HOUR)
    return `${plural(Math.floor(ms / DAY), 'day')} ${hours ? `${hours} h` : `${Math.floor((ms % DAY) / MINUTE)} min`}`
  }
  const years = ms / YEAR
  if (years < 100) return `${years.toFixed(1)} years`
  // Nobody knows these better than this.
  if (years < 1e6) return `${whole.format(Number(years.toPrecision(3)))} years`
  return `${Number((years / 1e6).toFixed(1))} million years`
}

const two = (value: number) => String(Math.floor(value)).padStart(2, '0')

/** A countdown: "7:55", "4:08:12", "1 day 0:03:07", "4 years 90 days". */
export function clock(ms: number) {
  const left = Math.max(0, ms)
  if (left > 100 * YEAR) return span(left)
  if (left > YEAR) return `${plural(Math.floor(left / YEAR), 'year')} ${plural(Math.floor((left % YEAR) / DAY), 'day')}`
  const days = Math.floor(left / DAY)
  const hours = Math.floor((left % DAY) / HOUR)
  const tail = `${two((left % MINUTE) / SECOND)}`
  const minutes = (left % HOUR) / MINUTE
  if (days) return `${plural(days, 'day')} ${hours}:${two(minutes)}:${tail}`
  return hours ? `${hours}:${two(minutes)}:${tail}` : `${Math.floor(minutes)}:${tail}`
}

const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' })
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' })
const month = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })

/** "at 14:32", "on Tuesday at 14:32", "on 3 January at 14:32", "in June 2035", "in 2576", "in the year 28,726". */
export function moment(ms: number, now: number) {
  const away = Math.abs(ms - now)
  if (away > 100 * YEAR) {
    // Dates stop working a quarter of a million years from now, so this counts years by itself.
    const year = Math.round(new Date(now).getFullYear() + (ms - now) / YEAR)
    return year < 10000 ? `in ${year}` : `in the year ${whole.format(year)}`
  }
  if (away > 300 * DAY) return `in ${month.format(ms)}`
  const at = `at ${time.format(ms)}`
  if (new Date(ms).toDateString() === new Date(now).toDateString()) return at
  return away < 6 * DAY ? `on ${weekday.format(ms)} ${at}` : `on ${date.format(ms)} ${at}`
}

/** What looking at it means: its light left a while ago. Nothing to say when that's too short to matter. */
export function seenAs(way: number, now: number) {
  if (way < SECOND) return ''
  if (way < 90 * SECOND) return `You see it as it was ${span(way)} ago.`
  if (way > 1e6 * YEAR) return 'You see it as it was long before there were people like us.'
  if (way > 1e4 * YEAR) return 'You see it as it was in the last ice age.'
  return `You see it as it was ${moment(now - way, now)}.`
}

/** "228,123,456 km", "40.2 trillion km", "24 million trillion km". */
export function kilometres(km: number) {
  if (km > 1e18) return `${whole.format(km / 1e18)} million trillion km`
  if (km > 1e15) return `${whole.format(Number((km / 1e12).toPrecision(3)))} trillion km`
  return km > 1e12 ? `${(km / 1e12).toFixed(1)} trillion km` : `${whole.format(km)} km`
}
