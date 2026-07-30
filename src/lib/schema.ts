import { VENUE } from './venue'
import { toOpeningHoursSpecification, type HoursDoc } from './hours'

/* ==========================================================================
   STRUCTURED DATA

   The current site publishes none at all. That forfeits rich results, lets
   aggregators become the authority on the restaurant's own hours, and — now
   that a real share of "where should we eat tonight" resolves inside an answer
   engine rather than a results page — means the menu is invisible to the
   systems people actually ask.

   Everything here is generated from the same CMS records the page renders, so
   the markup cannot drift out of sync with what a human sees.
   ========================================================================== */

type MenuItemDoc = {
  name: string
  description?: string | null
  price?: number | null
  section?: string | null
  dietary?: string[] | null
}

const SUITABLE_FOR_DIET: Record<string, string> = {
  vegetarian: 'https://schema.org/VegetarianDiet',
  vegan: 'https://schema.org/VeganDiet',
  'gluten-free': 'https://schema.org/GlutenFreeDiet',
}

export function restaurantSchema({
  hours,
  siteUrl,
  rating,
  reviewCount,
}: {
  hours: HoursDoc
  siteUrl: string
  rating?: number | null
  reviewCount?: number | null
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${siteUrl}#restaurant`,
    name: VENUE.name,
    url: siteUrl,
    telephone: VENUE.phone,
    email: VENUE.email,
    priceRange: '$$',
    servesCuisine: ['Seafood', 'Oyster Bar', 'Small Plates'],
    acceptsReservations: VENUE.openTableUrl,
    address: {
      '@type': 'PostalAddress',
      streetAddress: VENUE.street,
      addressLocality: VENUE.city,
      addressRegion: VENUE.region,
      postalCode: VENUE.postal,
      addressCountry: VENUE.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: VENUE.lat,
      longitude: VENUE.lng,
    },
    hasMap: VENUE.googleMapsUrl,
    sameAs: [VENUE.social.instagram, VENUE.social.facebook],
    openingHoursSpecification: toOpeningHoursSpecification(hours),
    // Only emitted when both values exist. An aggregateRating with a
    // fabricated or partial count is exactly the kind of markup that earns a
    // manual penalty rather than a rich result.
    ...(typeof rating === 'number' && typeof reviewCount === 'number' && reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: rating,
            reviewCount,
            bestRating: 5,
          },
        }
      : {}),
  }
}

export function menuSchema({
  items,
  siteUrl,
  sectionLabels,
}: {
  items: MenuItemDoc[]
  siteUrl: string
  sectionLabels: Record<string, string>
}) {
  const grouped = new Map<string, MenuItemDoc[]>()
  for (const item of items) {
    const key = item.section ?? 'other'
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key)!.push(item)
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    '@id': `${siteUrl}/menu#menu`,
    name: `${VENUE.name} menu`,
    inLanguage: 'en-CA',
    hasMenuSection: [...grouped.entries()].map(([section, sectionItems]) => ({
      '@type': 'MenuSection',
      name: sectionLabels[section] ?? section,
      hasMenuItem: sectionItems.map((item) => ({
        '@type': 'MenuItem',
        name: item.name,
        ...(item.description ? { description: item.description } : {}),
        ...(typeof item.price === 'number'
          ? {
              offers: {
                '@type': 'Offer',
                price: item.price.toFixed(2),
                priceCurrency: 'CAD',
              },
            }
          : {}),
        ...(item.dietary?.some((d) => SUITABLE_FOR_DIET[d])
          ? {
              suitableForDiet: item.dietary
                .map((d) => SUITABLE_FOR_DIET[d])
                .filter(Boolean),
            }
          : {}),
      })),
    })),
  }
}
