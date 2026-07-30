/* ==========================================================================
   VENUE HOURS — America/St_Johns

   St. John's runs UTC-3:30 in winter and UTC-2:30 on daylight time. It is one
   of the only half-hour offsets in North America, and it is precisely the
   thing a generic build gets wrong: everything is computed against the
   server's clock or the visitor's clock, and the site cheerfully reports
   "closed" to someone standing outside a full dining room.

   Every calculation here resolves wall-clock times against the VENUE
   timezone, using the Intl database rather than a hardcoded offset, so DST
   transitions are handled without a library and without a maintenance date.

   Nothing in this module touches Payload or React — it is pure data in,
   status out, which is what makes it testable.
   ========================================================================== */

export const VENUE_TZ = 'America/St_Johns'

export type ServiceName = 'brunch' | 'dinner'

export type ServiceRow = {
  /** '0' Sunday … '6' Saturday, matching the Hours global. */
  day: string
  service: ServiceName
  opens: string // 'HH:mm' wall clock
  closes: string // 'HH:mm' wall clock
  closesNextDay?: boolean | null
}

export type ExceptionRow = {
  date: string // ISO date
  closed?: boolean | null
  opens?: string | null
  closes?: string | null
  note?: string | null
}

export type HoursDoc = {
  services?: ServiceRow[] | null
  exceptions?: ExceptionRow[] | null
  barWalkInOnly?: boolean | null
}

export type VenueStatus = {
  open: boolean
  /** Which service is live right now. Null when closed. */
  service: ServiceName | null
  /** When the current service ends. Null when closed. */
  closesAt: Date | null
  /** When the next service begins. Null when open, or when nothing is scheduled. */
  opensAt: Date | null
  /** "until midnight", "until 10pm" — ready to render. */
  closesLabel: string | null
  /** "Thursday at 5pm", "at 5pm" — ready to render. */
  opensLabel: string | null
  /** Exception note, e.g. "Closed Christmas Day". */
  note: string | null
  barWalkInOnly: boolean
}

/* --------------------------------------------------------------------------
   Timezone primitives
   -------------------------------------------------------------------------- */

const PARTS_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: VENUE_TZ,
  hour12: false,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  weekday: 'short',
})

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
}

export type VenueParts = {
  year: number
  month: number // 1-12
  day: number
  hour: number
  minute: number
  weekday: number // 0-6, Sunday = 0
}

/** Wall-clock parts at the venue for a given absolute instant. */
export function venueParts(instant: Date): VenueParts {
  const parts = PARTS_FMT.formatToParts(instant)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '0'
  // Some engines emit hour '24' for midnight under hour12:false.
  const hour = Number(get('hour')) % 24
  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    hour,
    minute: Number(get('minute')),
    weekday: WEEKDAY_INDEX[get('weekday')] ?? 0,
  }
}

/** Venue UTC offset in ms at a given instant. Positive east of UTC. */
function offsetMs(instant: Date): number {
  const p = venueParts(instant)
  const secs = Number(
    PARTS_FMT.formatToParts(instant).find((x) => x.type === 'second')?.value ?? '0',
  )
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, secs)
  // Drop sub-second noise so the comparison is exact.
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000
}

/**
 * Convert a venue wall-clock time to an absolute instant.
 *
 * Two passes: the first offset guess can be wrong within a few hours of a DST
 * transition, so the result is re-resolved against the corrected instant. For
 * a half-hour-offset zone this matters more than usual — an error here is 30
 * minutes, not a clean hour, so it never looks like an obvious bug.
 */
export function wallToInstant(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): Date {
  const naive = Date.UTC(year, month - 1, day, hour, minute, 0)
  let utc = naive - offsetMs(new Date(naive))
  utc = naive - offsetMs(new Date(utc))
  return new Date(utc)
}

function parseHhmm(value: string): { hour: number; minute: number } | null {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value)
  if (!m) return null
  return { hour: Number(m[1]), minute: Number(m[2]) }
}

/** Calendar date shifted by whole days, in venue-local terms. */
function shiftDate(p: VenueParts, days: number): { year: number; month: number; day: number } {
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day))
  d.setUTCDate(d.getUTCDate() + days)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
}

function weekdayOf(year: number, month: number, day: number): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

function isoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/**
 * Calendar key for an exception date.
 *
 * Payload's `dayOnly` picker stores the chosen day as UTC midnight. In any
 * zone behind UTC that instant lands on the PREVIOUS local day — 25 December
 * stored as 2026-12-25T00:00Z is 24 December, 8:30pm in St. John's. Resolving
 * these through the venue timezone therefore shifts every holiday closure back
 * by one day, silently.
 *
 * A day-only field means "the calendar day as typed", so it is read with UTC
 * components and never converted. This is deliberately different from how
 * every other instant in this module is handled.
 */
function exceptionKey(value: string): string {
  const d = new Date(value)
  return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
}

/* --------------------------------------------------------------------------
   Formatting
   -------------------------------------------------------------------------- */

const TIME_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: VENUE_TZ,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

const DAY_FMT = new Intl.DateTimeFormat('en-CA', { timeZone: VENUE_TZ, weekday: 'long' })

/** "midnight", "noon", "10pm", "5:30pm" — lowercase, no space, no ":00". */
export function formatVenueTime(instant: Date): string {
  const p = venueParts(instant)
  if (p.hour === 0 && p.minute === 0) return 'midnight'
  if (p.hour === 12 && p.minute === 0) return 'noon'
  return TIME_FMT.format(instant)
    .replace(/\s/g, '')
    .replace(/:00/, '')
    .toLowerCase()
    .replace(/\./g, '')
}

/* --------------------------------------------------------------------------
   Window construction
   -------------------------------------------------------------------------- */

type Window = { start: Date; end: Date; service: ServiceName; note: string | null }

function windowsForDate(
  hours: HoursDoc,
  year: number,
  month: number,
  day: number,
): Window[] {
  const key = isoDate(year, month, day)

  const exception = (hours.exceptions ?? []).find(
    (e) => Boolean(e?.date) && exceptionKey(e.date) === key,
  )

  if (exception) {
    if (exception.closed !== false) {
      // Closed all day — no windows, but the note still surfaces.
      return []
    }
    const o = exception.opens ? parseHhmm(exception.opens) : null
    const c = exception.closes ? parseHhmm(exception.closes) : null
    if (!o || !c) return []
    return [
      {
        start: wallToInstant(year, month, day, o.hour, o.minute),
        end: wallToInstant(year, month, day, c.hour, c.minute),
        service: 'dinner',
        note: exception.note ?? null,
      },
    ]
  }

  const weekday = weekdayOf(year, month, day)

  return (hours.services ?? [])
    .filter((s) => Number(s.day) === weekday)
    .flatMap((s) => {
      const o = parseHhmm(s.opens)
      const c = parseHhmm(s.closes)
      if (!o || !c) return []

      const start = wallToInstant(year, month, day, o.hour, o.minute)
      const endBase = s.closesNextDay
        ? shiftDate({ year, month, day, hour: 0, minute: 0, weekday }, 1)
        : { year, month, day }
      const end = wallToInstant(endBase.year, endBase.month, endBase.day, c.hour, c.minute)

      // A window that ends at or before it starts means closesNextDay was not
      // ticked on a service that runs past midnight. Rather than silently
      // reporting "closed" while the room is full, assume the intent.
      if (end.getTime() <= start.getTime()) {
        const rolled = shiftDate({ year, month, day, hour: 0, minute: 0, weekday }, 1)
        return [
          {
            start,
            end: wallToInstant(rolled.year, rolled.month, rolled.day, c.hour, c.minute),
            service: s.service,
            note: null,
          },
        ]
      }

      return [{ start, end, service: s.service, note: null }]
    })
}

function exceptionNoteFor(hours: HoursDoc, instant: Date): string | null {
  const p = venueParts(instant)
  const key = isoDate(p.year, p.month, p.day)
  const ex = (hours.exceptions ?? []).find(
    (e) => Boolean(e?.date) && exceptionKey(e.date) === key,
  )
  return ex?.note ?? null
}

/* --------------------------------------------------------------------------
   Public API
   -------------------------------------------------------------------------- */

/**
 * Resolve the venue's status at a given instant.
 *
 * Looks at yesterday, today and the next six days so a service that began
 * before midnight is still caught, and so "opens Thursday at 5pm" works on a
 * Monday afternoon when the venue is shut for three days.
 */
export function getVenueStatus(hours: HoursDoc, now: Date = new Date()): VenueStatus {
  const today = venueParts(now)
  const barWalkInOnly = hours.barWalkInOnly !== false

  const windows: Window[] = []
  for (let offset = -1; offset <= 7; offset++) {
    const d = shiftDate(today, offset)
    windows.push(...windowsForDate(hours, d.year, d.month, d.day))
  }
  windows.sort((a, b) => a.start.getTime() - b.start.getTime())

  const current = windows.find(
    (w) => now.getTime() >= w.start.getTime() && now.getTime() < w.end.getTime(),
  )

  if (current) {
    return {
      open: true,
      service: current.service,
      closesAt: current.end,
      opensAt: null,
      closesLabel: `until ${formatVenueTime(current.end)}`,
      opensLabel: null,
      note: current.note ?? exceptionNoteFor(hours, now),
      barWalkInOnly,
    }
  }

  const next = windows.find((w) => w.start.getTime() > now.getTime()) ?? null

  let opensLabel: string | null = null
  if (next) {
    const n = venueParts(next.start)
    const sameDay =
      n.year === today.year && n.month === today.month && n.day === today.day
    const time = formatVenueTime(next.start)
    opensLabel = sameDay ? `at ${time}` : `${DAY_FMT.format(next.start)} at ${time}`
  }

  return {
    open: false,
    service: null,
    closesAt: null,
    opensAt: next?.start ?? null,
    closesLabel: null,
    opensLabel,
    note: exceptionNoteFor(hours, now),
    barWalkInOnly,
  }
}

/**
 * schema.org openingHoursSpecification, generated from the same source as the
 * on-page status. The current site publishes no structured data at all, which
 * forfeits rich results and lets aggregators become the authority on hours.
 */
export function toOpeningHoursSpecification(hours: HoursDoc) {
  const DAY_NAMES = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ]
  return (hours.services ?? []).map((s) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: `https://schema.org/${DAY_NAMES[Number(s.day)] ?? 'Monday'}`,
    opens: s.opens,
    closes: s.closes,
  }))
}
