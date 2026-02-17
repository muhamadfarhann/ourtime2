import { addWibMonths, addWibYears, wibPartsFromMs } from './wib'

export type CalendarDuration = {
  years: number
  months: number
  days: number
  hours: number
  minutes: number
  seconds: number
}

const MS_SECOND = 1_000
const MS_MINUTE = 60 * MS_SECOND
const MS_HOUR = 60 * MS_MINUTE
const MS_DAY = 24 * MS_HOUR

export function diffWibCalendar(startMsUtc: number, endMsUtc: number): CalendarDuration {
  const start = startMsUtc
  const end = Math.max(endMsUtc, startMsUtc)

  const startWib = wibPartsFromMs(start)
  const endWib = wibPartsFromMs(end)

  let years = endWib.year - startWib.year
  let cursor = addWibYears(start, years)
  if (cursor > end) {
    years -= 1
    cursor = addWibYears(start, years)
  }

  const afterYears = cursor
  const afterYearsWib = wibPartsFromMs(afterYears)
  let months =
    (endWib.year - afterYearsWib.year) * 12 + (endWib.month - afterYearsWib.month)

  cursor = addWibMonths(afterYears, months)
  if (cursor > end) {
    months -= 1
    cursor = addWibMonths(afterYears, months)
  }

  let remaining = end - cursor
  const days = Math.floor(remaining / MS_DAY)
  remaining -= days * MS_DAY
  const hours = Math.floor(remaining / MS_HOUR)
  remaining -= hours * MS_HOUR
  const minutes = Math.floor(remaining / MS_MINUTE)
  remaining -= minutes * MS_MINUTE
  const seconds = Math.floor(remaining / MS_SECOND)

  return { years, months, days, hours, minutes, seconds }
}
