import { onBeforeUnmount, onMounted, ref } from 'vue'
import { wibPartsFromMs } from './wib'

type SyncState = {
  isSynced: boolean
  lastSyncMsUtc: number | null
  source: string
  error: string | null
}

const DEFAULT_CALENDAR_URL = 'https://libur.deno.dev/api/today'
const MS_DAY = 86_400_000

function wibDateString(msUtc: number) {
  const p = wibPartsFromMs(msUtc)
  const mm = String(p.month).padStart(2, '0')
  const dd = String(p.day).padStart(2, '0')
  return `${p.year}-${mm}-${dd}`
}

function wibMidnightMsUtcFromDateString(dateYYYYMMDD: string) {
  return Date.parse(`${dateYYYYMMDD}T00:00:00+07:00`)
}

async function fetchJsonNoStore(url: string, timeoutMs: number) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { cache: 'no-store', signal: controller.signal })
    const json: unknown = await res.json()
    return { res, json }
  } finally {
    window.clearTimeout(timer)
  }
}

export function useServerNow(options?: {
  timeUrl?: string
  calendarUrl?: string
  tickMs?: number
  resyncMs?: number
}) {
  const timeUrl = options?.timeUrl
  const calendarUrl = options?.calendarUrl ?? DEFAULT_CALENDAR_URL
  const tickMs = options?.tickMs ?? 200
  const resyncMs = options?.resyncMs ?? 5 * 60_000

  const nowMsUtc = ref(Date.now())
  const state = ref<SyncState>({
    isSynced: false,
    lastSyncMsUtc: null,
    source: calendarUrl,
    error: null,
  })

  let basePerf = performance.now()
  let baseServerMsUtc = Date.now()
  let tickTimer: number | null = null
  let resyncTimer: number | null = null

  function computeNowMsUtc() {
    return baseServerMsUtc + (performance.now() - basePerf)
  }

  async function syncOnce() {
    try {
      const sources: string[] = []
      const timeoutMs = 8_000
      let serverMsUtc = Date.now()

      if (timeUrl) {
        try {
          const { json } = await fetchJsonNoStore(timeUrl, timeoutMs)
          const unixtimeSeconds =
            typeof (json as { unixtime?: unknown }).unixtime === 'number'
              ? (json as { unixtime: number }).unixtime
              : null
          if (unixtimeSeconds != null) {
            serverMsUtc = unixtimeSeconds * 1000
            sources.push(timeUrl)
          }
        } catch {
        }
      }

      const { res: calRes, json: calJson } = await fetchJsonNoStore(calendarUrl, timeoutMs)

      const dateHeader = calRes.headers.get('date')
      const headerMsUtc = dateHeader ? new Date(dateHeader).getTime() : NaN
      if (Number.isFinite(headerMsUtc)) {
        serverMsUtc = headerMsUtc
        sources.push(`${calendarUrl} (header Date)`)
      } else {
        sources.push('waktu perangkat')
        sources.push(`${calendarUrl} (tanggal)`)
      }

      const calendarDate =
        typeof (calJson as { date?: unknown }).date === 'string'
          ? (calJson as { date: string }).date
          : null
      if (calendarDate != null) {
        const fromTimeApi = wibDateString(serverMsUtc)
        if (fromTimeApi !== calendarDate) {
          const a = wibMidnightMsUtcFromDateString(fromTimeApi)
          const b = wibMidnightMsUtcFromDateString(calendarDate)
          if (Number.isFinite(a) && Number.isFinite(b)) {
            const diffDays = Math.round((b - a) / MS_DAY)
            serverMsUtc += diffDays * MS_DAY
          }
        }
      }

      basePerf = performance.now()
      baseServerMsUtc = serverMsUtc

      state.value = {
        ...state.value,
        isSynced: true,
        lastSyncMsUtc: serverMsUtc,
        source: sources.length ? sources.join(' + ') : calendarUrl,
        error: null,
      }
    } catch (e) {
      state.value = { ...state.value, isSynced: false, error: null, source: 'waktu perangkat' }
    }
  }

  function startTicking() {
    if (tickTimer != null) window.clearInterval(tickTimer)
    tickTimer = window.setInterval(() => {
      nowMsUtc.value = computeNowMsUtc()
    }, tickMs)
  }

  function startResync() {
    if (resyncTimer != null) window.clearInterval(resyncTimer)
    resyncTimer = window.setInterval(() => {
      void syncOnce()
    }, resyncMs)
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'visible') void syncOnce()
  }

  onMounted(() => {
    nowMsUtc.value = computeNowMsUtc()
    void syncOnce()
    startTicking()
    startResync()
    document.addEventListener('visibilitychange', onVisibilityChange)
  })

  onBeforeUnmount(() => {
    if (tickTimer != null) window.clearInterval(tickTimer)
    if (resyncTimer != null) window.clearInterval(resyncTimer)
    document.removeEventListener('visibilitychange', onVisibilityChange)
  })

  return { nowMsUtc, state, syncOnce }
}
