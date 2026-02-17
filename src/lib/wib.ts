export const WIB_OFFSET_MINUTES = 7 * 60
export const WIB_OFFSET_MS = WIB_OFFSET_MINUTES * 60_000

export type WibParts = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

export function isLeapYear(year: number) {
  if (year % 400 === 0) return true
  if (year % 100 === 0) return false
  return year % 4 === 0
}

export function daysInMonth(year: number, month: number) {
  const m = month
  if (m === 2) return isLeapYear(year) ? 29 : 28
  if (m === 4 || m === 6 || m === 9 || m === 11) return 30
  return 31
}

export function wibPartsFromMs(msUtc: number): WibParts {
  const d = new Date(msUtc + WIB_OFFSET_MS)
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
  }
}

export function msFromWibParts(parts: WibParts): number {
  const msWibAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    0,
  )
  return msWibAsUtc - WIB_OFFSET_MS
}

export function addWibYears(msUtc: number, years: number): number {
  const p = wibPartsFromMs(msUtc)
  const year = p.year + years
  const day = Math.min(p.day, daysInMonth(year, p.month))
  return msFromWibParts({ ...p, year, day })
}

export function addWibMonths(msUtc: number, months: number): number {
  const p = wibPartsFromMs(msUtc)
  const total = (p.year * 12 + (p.month - 1)) + months
  const year = Math.floor(total / 12)
  const month = (total % 12) + 1
  const day = Math.min(p.day, daysInMonth(year, month))
  return msFromWibParts({ ...p, year, month, day })
}
