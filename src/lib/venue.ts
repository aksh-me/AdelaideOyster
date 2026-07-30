/**
 * Venue facts, in one place.
 *
 * Coordinates read off the Google Maps entity for the restaurant. The Place ID
 * is kept because Google's directions deep links resolve far more reliably
 * against a place than against a lat/lng pair, which can drop a pin in the
 * harbour rather than at the door.
 */
export const VENUE = {
  name: 'The Adelaide Oyster House',
  street: '334 Water Street',
  city: 'St. John’s',
  region: 'NL',
  postal: 'A1C 1C1',
  country: 'CA',
  phone: '+17097227222',
  phoneDisplay: '(709) 722-7222',
  email: 'theadelaideoysterhouse@gmail.com',
  lat: 47.5612535,
  lng: -52.7107027,
  googlePlaceId: 'ChIJVV_b17WjDEsRug_LEHK-hA0',
  googleMapsUrl: 'https://maps.app.goo.gl/JJBBCboCtbivXpTL6',
  social: {
    instagram: 'https://www.instagram.com/theadelaideoysterhouse/',
    facebook: 'https://www.facebook.com/theadelaideoysterhouse/',
  },
  openTableUrl: 'https://www.opentable.com/restaurant/profile/732820',
  /* Google's own one-line description of the business. */
  blurb:
    'Hip destination for seafood, shellfish & small plates with craft beer, wines & signature cocktails.',
  plusCode: 'H76Q+GP St. John’s',
} as const

export const FULL_ADDRESS = `${VENUE.street}, ${VENUE.city} ${VENUE.region} ${VENUE.postal}`

/**
 * Platform-aware directions URL.
 *
 * Apple Maps on iOS and macOS, Google Maps everywhere else. Sending an iPhone
 * user to Google Maps means a browser tab, a cookie banner, and an app-store
 * prompt — three screens before they get a route. This is the entire "one-click
 * navigation" requirement, and it costs about ten lines.
 *
 * Server-safe: with no userAgent it returns the Google URL, which works
 * everywhere, so SSR output is never wrong, only sometimes non-optimal.
 */
export function directionsUrl(userAgent?: string | null): string {
  const dest = `${VENUE.lat},${VENUE.lng}`
  const label = encodeURIComponent(VENUE.name)

  if (userAgent && /iPad|iPhone|iPod|Macintosh/i.test(userAgent)) {
    return `https://maps.apple.com/?daddr=${dest}&q=${label}&dirflg=d`
  }

  return `https://www.google.com/maps/dir/?api=1&destination=${dest}&destination_place_id=${VENUE.googlePlaceId}`
}

/** Client-side equivalent, for buttons that resolve on tap. */
export function clientDirectionsUrl(): string {
  if (typeof navigator === 'undefined') return directionsUrl(null)
  return directionsUrl(navigator.userAgent)
}
