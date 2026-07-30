import test from 'node:test'
import assert from 'node:assert/strict'
import { getVenueStatus, formatVenueTime, venueParts, type HoursDoc } from './hours.ts'

/* ==========================================================================
   Run with:  npm run test

   These cases exist because America/St_Johns is a half-hour offset zone
   (UTC-3:30 winter, UTC-2:30 summer). A hardcoded offset, or any calculation
   that leans on the server's clock, passes the summer cases and fails the
   winter ones — which is exactly the bug that ships unnoticed, because it is
   30 minutes wrong rather than an obvious whole hour.
   ========================================================================== */

const HOURS: HoursDoc = {
  barWalkInOnly: true,
  services: [
    { day: '1', service: 'dinner', opens: '17:00', closes: '22:00' },
    { day: '2', service: 'dinner', opens: '17:00', closes: '22:00' },
    { day: '3', service: 'dinner', opens: '17:00', closes: '22:00' },
    { day: '4', service: 'dinner', opens: '17:00', closes: '00:00', closesNextDay: true },
    { day: '5', service: 'brunch', opens: '12:00', closes: '15:00' },
    { day: '5', service: 'dinner', opens: '17:00', closes: '00:00', closesNextDay: true },
    { day: '6', service: 'brunch', opens: '12:00', closes: '15:00' },
    { day: '6', service: 'dinner', opens: '17:00', closes: '00:00', closesNextDay: true },
    { day: '0', service: 'dinner', opens: '17:00', closes: '00:00', closesNextDay: true },
  ],
  exceptions: [
    { date: '2026-12-25T00:00:00.000Z', closed: true, note: 'Closed Christmas Day' },
  ],
}

const at = (utc: string) => getVenueStatus(HOURS, new Date(utc))

test('half-hour offset resolves in both DST states', () => {
  // 19:30Z in July is 17:00 NDT (UTC-2:30)
  const summer = venueParts(new Date('2026-07-27T19:30:00Z'))
  assert.equal(summer.hour, 17, 'NDT should be UTC-2:30')
  assert.equal(summer.minute, 0)

  // 20:30Z in January is 17:00 NST (UTC-3:30)
  const winter = venueParts(new Date('2026-01-14T20:30:00Z'))
  assert.equal(winter.hour, 17, 'NST should be UTC-3:30')
  assert.equal(winter.minute, 0)
})

test('summer — dinner service boundaries are exact', () => {
  const before = at('2026-07-27T19:29:00Z') // Mon 16:59 NDT
  assert.equal(before.open, false)
  assert.equal(before.opensLabel, 'at 5pm')

  const opening = at('2026-07-27T19:30:00Z') // Mon 17:00 NDT
  assert.equal(opening.open, true)
  assert.equal(opening.service, 'dinner')
  assert.equal(opening.closesLabel, 'until 10pm')

  const last = at('2026-07-28T00:29:00Z') // Mon 21:59 NDT
  assert.equal(last.open, true)

  const shut = at('2026-07-28T00:30:00Z') // Mon 22:00 NDT
  assert.equal(shut.open, false)
})

test('winter — same boundaries hold at the other offset', () => {
  const before = at('2026-01-14T20:29:00Z') // Wed 16:59 NST
  assert.equal(before.open, false)
  assert.equal(before.opensLabel, 'at 5pm')

  const open = at('2026-01-14T20:30:00Z') // Wed 17:00 NST
  assert.equal(open.open, true)
  assert.equal(open.service, 'dinner')
  assert.equal(open.closesLabel, 'until 10pm')
})

test('service running past midnight does not evaluate as zero-length', () => {
  const late = at('2026-07-31T02:00:00Z') // Thu 23:30 NDT
  assert.equal(late.open, true, 'Thursday runs to midnight')
  assert.equal(late.closesLabel, 'until midnight')

  const sunday = at('2026-08-03T02:29:00Z') // Sun 23:59 NDT
  assert.equal(sunday.open, true)
})

test('after a midnight close, next opening is found on the correct day', () => {
  const afterClose = at('2026-07-31T02:31:00Z') // Fri 00:01 NDT
  assert.equal(afterClose.open, false)
  assert.equal(afterClose.opensLabel, 'at noon', 'Friday brunch is next')
})

test('brunch is a distinct service, and the afternoon gap is closed', () => {
  const brunch = at('2026-07-31T15:30:00Z') // Fri 13:00 NDT
  assert.equal(brunch.open, true)
  assert.equal(brunch.service, 'brunch')
  assert.equal(brunch.closesLabel, 'until 3pm')

  const gap = at('2026-07-31T18:30:00Z') // Fri 16:00 NDT
  assert.equal(gap.open, false, 'closed between brunch and dinner')
  assert.equal(gap.opensLabel, 'at 5pm')
})

test('date exceptions override the weekly pattern', () => {
  // 22:00Z on the 25th is 18:30 NST on the 25th — normally mid-dinner.
  const xmas = at('2026-12-25T22:00:00Z')
  assert.equal(xmas.open, false)
  assert.equal(xmas.note, 'Closed Christmas Day')
})

test('exception does not bleed onto the previous day (UTC-midnight trap)', () => {
  // REGRESSION: dayOnly fields store UTC midnight, which in a zone behind UTC
  // lands on the previous local day. Resolving the exception through the venue
  // timezone shifted every holiday closure back by one, so the venue showed
  // closed on the 24th and open on the 25th.
  const christmasEve = at('2026-12-24T22:00:00Z') // Thu 18:30 NST
  assert.equal(christmasEve.open, true, 'the 24th is a normal Thursday service')
  assert.equal(christmasEve.note, null)
})

test('time formatting is human, not machine', () => {
  assert.equal(formatVenueTime(new Date('2026-08-01T02:30:00Z')), 'midnight')
  assert.equal(formatVenueTime(new Date('2026-07-31T14:30:00Z')), 'noon')
  assert.equal(formatVenueTime(new Date('2026-07-31T17:30:00Z')), '3pm')
})

test('bar walk-in policy defaults to true and survives round trip', () => {
  assert.equal(at('2026-07-27T19:30:00Z').barWalkInOnly, true)
  assert.equal(getVenueStatus({ services: [] }, new Date()).barWalkInOnly, true)
  assert.equal(
    getVenueStatus({ services: [], barWalkInOnly: false }, new Date()).barWalkInOnly,
    false,
  )
})
