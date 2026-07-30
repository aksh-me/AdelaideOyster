/* ==========================================================================
   SPEC-BUILD SEED DATA

   PROVENANCE — read before treating any of this as fact.

   This is a spec build, so the content below is RECONSTRUCTED, not supplied
   by the restaurant:

   • HOURS AND RATING ARE NOW REAL. Both were read from the restaurant's own
     Google Business Profile, which the listing says the business updated 5
     weeks ago. Seven days, noon to midnight. The earlier split-service and
     weekend-brunch pattern came from third-party aggregators and was wrong.

   • Menu items are drawn from dishes named repeatedly in public reviews and
     menu aggregators. PRICES ARE INVENTED — plausible for St. John's, but
     entirely fabricated. Every one must be replaced before this touches a
     real domain.

   • Oyster varietals are real Atlantic Canadian farms with real approximate
     coordinates. Taste-axis values are my own characterisation, not the
     restaurant's, and should be re-scored by whoever runs the raw bar.

   • THE NEWFOUNDLAND ENTRY IS A PLACEHOLDER. The claim that this was the
     first restaurant in the province to serve locally grown oysters is
     well-documented, but I could not verify which specific farm supplies
     them. The name below is a stand-in and must be confirmed.
   ========================================================================== */

export const HOURS_SEED = {
  // Google shows 'Accepts reservations' and 'Dinner reservations recommended',
  // not walk-in-only. The earlier walk-in claim was reconstructed and wrong.
  barWalkInOnly: false,
  services: [
    // Seven days, noon to midnight, per the business's own Google listing.
    // closesNextDay is set on every row because 00:00 belongs to the following
    // day — without it each window evaluates as zero length and the site would
    // report 'closed' during every service.
    { day: '1' as const, service: 'dinner' as const, opens: '12:00', closes: '00:00', closesNextDay: true },
    { day: '2' as const, service: 'dinner' as const, opens: '12:00', closes: '00:00', closesNextDay: true },
    { day: '3' as const, service: 'dinner' as const, opens: '12:00', closes: '00:00', closesNextDay: true },
    { day: '4' as const, service: 'dinner' as const, opens: '12:00', closes: '00:00', closesNextDay: true },
    { day: '5' as const, service: 'dinner' as const, opens: '12:00', closes: '00:00', closesNextDay: true },
    { day: '6' as const, service: 'dinner' as const, opens: '12:00', closes: '00:00', closesNextDay: true },
    { day: '0' as const, service: 'dinner' as const, opens: '12:00', closes: '00:00', closesNextDay: true },
  ],
  exceptions: [],
}

export const HOME_SEED = {
  thesis: 'We shuck. You sit. It gets loud.',
  thesisBody:
    'Six or seven varietals on ice, most of them pulled out of water within a day’s drive. Small plates that borrow from everywhere and apologise to nobody. A room that is louder at ten than it was at seven, on purpose.',
  roomCaption: 'Thursday, 9:40pm',
  rawBarIntro: 'Whatever came in today, on ice, until it runs out.',
  // Real, from the restaurant's own Google Business Profile.
  rating: 4.5,
  reviewCount: 886,
  ratingSource: 'Google',
  ratingSourceUrl: 'https://maps.app.goo.gl/JJBBCboCtbivXpTL6',
  ratingCheckedOn: '2026-07-30T00:00:00.000Z',
}

export const OYSTERS_SEED = [
  {
    name: 'Beau Soleil',
    farm: 'Beausoleil Oyster Farm',
    region: 'nb',
    localGrown: false,
    lat: 47.2437,
    lng: -65.0742,
    salinity: 4,
    sweetness: 3,
    minerality: 3,
    size: 'cocktail',
    price: 4.5,
    available: true,
    housePick: true,
    shellNotes: 'Small, deep cup, clean bright shell.',
    tastingNote:
      'Tumbled in the Miramichi. Crisp, restrained, finishes clean — the one to start a dozen with.',
  },
  {
    name: 'Raspberry Point',
    farm: 'Raspberry Point Oyster Co.',
    region: 'pe',
    localGrown: false,
    lat: 46.4231,
    lng: -62.8489,
    salinity: 3,
    sweetness: 4,
    minerality: 2,
    size: 'standard',
    price: 4.0,
    available: true,
    housePick: false,
    shellNotes: 'Deep cup, heavy for its size.',
    tastingNote: 'Sweet up front, faint cucumber on the finish. The easiest oyster on the board.',
  },
  {
    name: 'Colville Bay',
    farm: 'Johnson Shellfish',
    region: 'pe',
    localGrown: false,
    lat: 46.3542,
    lng: -62.2483,
    salinity: 3,
    sweetness: 4,
    minerality: 3,
    size: 'standard',
    price: 4.25,
    available: true,
    housePick: false,
    shellNotes: 'Distinctive green-tinged shell from the Souris River.',
    tastingNote: 'Grassy and sweet with a soft mineral tail. Green shell, gentle oyster.',
  },
  {
    name: 'Malpeque',
    farm: 'Malpeque Bay',
    region: 'pe',
    localGrown: false,
    lat: 46.5333,
    lng: -63.65,
    salinity: 3,
    sweetness: 3,
    minerality: 4,
    size: 'standard',
    price: 3.75,
    available: true,
    housePick: false,
    shellNotes: 'Classic elongated shell.',
    tastingNote: 'The benchmark. Lean, clean, a little stony. If you learned oysters here, this is why.',
  },
  {
    name: 'Aspy Bay',
    farm: 'Aspy Bay Oysters',
    region: 'ns',
    localGrown: false,
    lat: 46.9004,
    lng: -60.4183,
    salinity: 5,
    sweetness: 2,
    minerality: 4,
    size: 'large',
    price: 4.75,
    available: true,
    housePick: false,
    shellNotes: 'Rugged, heavily fluted shell.',
    tastingNote: 'Northern Cape Breton. Big salt, sharp stone finish. Order these if you like it loud.',
  },
  {
    name: 'Sober Island',
    farm: 'Sober Island Oyster Co.',
    region: 'ns',
    localGrown: false,
    lat: 44.8306,
    lng: -62.4525,
    salinity: 5,
    sweetness: 2,
    minerality: 5,
    size: 'cocktail',
    price: 5.0,
    available: false,
    housePick: false,
    shellNotes: 'Small, hard, dense shell — slow-grown.',
    tastingNote: 'Six years in cold Atlantic water. Intensely briny and flinty. Not a beginner oyster.',
  },
  {
    /* PLACEHOLDER — farm name unverified. See the provenance note above. */
    name: 'Placentia Bay',
    farm: 'Placentia Bay (farm name to be confirmed)',
    region: 'nl',
    localGrown: true,
    lat: 47.2456,
    lng: -54.0175,
    salinity: 4,
    sweetness: 3,
    minerality: 4,
    size: 'standard',
    price: 4.5,
    available: true,
    housePick: true,
    shellNotes: 'Thick cold-water shell.',
    tastingNote:
      'Grown here. We were the first room in the province to put a Newfoundland oyster on ice, and it still tastes like the reason why.',
  },
  {
    name: 'Lucky Lime',
    farm: 'Lucky Lime Oysters',
    region: 'pe',
    localGrown: false,
    lat: 46.4,
    lng: -63.15,
    salinity: 2,
    sweetness: 5,
    minerality: 2,
    size: 'petite',
    price: 4.0,
    available: true,
    housePick: false,
    shellNotes: 'Pale, almost lime-tinted shell.',
    tastingNote: 'Mild and properly sweet, barely any salt. The one we hand people who say they hate oysters.',
  },
] as const

export const MENU_SEED = [
  {
    name: 'Korean Fried Chicken',
    section: 'small-plates',
    price: 19,
    featured: true,
    dietary: ['spicy'],
    description: 'Double-fried, gochujang glaze, sesame, scallion.',
  },
  {
    name: 'Kimchi Hushpuppies',
    section: 'small-plates',
    price: 14,
    featured: true,
    dietary: ['vegetarian', 'spicy'],
    description: 'Fermented cabbage, cornmeal, buttermilk dip.',
  },
  {
    name: 'Pork Belly Wonton Tacos',
    section: 'handhelds',
    price: 17,
    featured: true,
    dietary: [],
    description: 'Crisp wonton shell, braised belly, pickled daikon, chili crisp.',
  },
  {
    name: 'Spicy Tuna Sticky Rice',
    section: 'small-plates',
    price: 21,
    featured: false,
    dietary: ['spicy'],
    description: 'Crisped rice cake, raw tuna, jalapeño, kewpie.',
  },
  {
    name: 'Buttermilk Chicken Wings',
    section: 'small-plates',
    price: 18,
    featured: false,
    dietary: [],
    description: 'Brined overnight, fried hard, your choice of sauce.',
  },
  {
    name: 'Cod Bites',
    section: 'small-plates',
    price: 17,
    featured: false,
    dietary: ['shellfish'],
    description: 'Salt cod, beer batter, lemon, tartar.',
  },
  {
    name: 'Garlic Noodles',
    section: 'larger',
    price: 22,
    featured: false,
    dietary: ['vegetarian'],
    description: 'A dangerous amount of garlic. Add shrimp if you like.',
  },
  {
    name: 'Crispy Fish Tacos',
    section: 'handhelds',
    price: 19,
    featured: false,
    dietary: [],
    description: 'Cabbage slaw, lime crema, salsa verde. Three to an order.',
  },
  {
    name: 'Oysters on the Half Shell',
    section: 'raw-bar',
    price: 4,
    featured: false,
    dietary: ['shellfish', 'gluten-free'],
    description: 'Priced each. Ask what came in today — the board changes.',
  },
  {
    name: 'The Adelaide Caesar',
    section: 'cocktails',
    price: 16,
    featured: false,
    dietary: ['shellfish'],
    description: 'Built properly, rimmed hard, garnished like a meal.',
  },
  {
    name: 'Mignonette Martini',
    section: 'cocktails',
    price: 18,
    featured: false,
    dietary: [],
    description: 'Gin, dry vermouth, shallot vinegar, cracked pepper. Drink it with a dozen.',
  },
  {
    name: 'Iceberg Sour',
    section: 'zero-proof',
    price: 11,
    featured: false,
    dietary: ['vegan'],
    description: 'Citrus, aquafaba, bitters. Nothing in it, all of the ceremony.',
  },
] as const
