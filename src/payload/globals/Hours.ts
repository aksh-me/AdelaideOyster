import type { GlobalConfig } from 'payload'

/* ==========================================================================
   HOURS

   The current site does not state its hours anywhere, so Yelp and Yellow Pages
   are the de facto source of truth and they drift. "Are you open?" is the
   single highest-intent question hitting a restaurant homepage. This global is
   the answer, and it feeds three things from one record:
     1. the live status line in the hero and nav overlay
     2. the /visit page
     3. schema.org openingHoursSpecification, so Google and AI answer engines
        can state it correctly without us hoping they guessed

   TIMEZONE
   St. John's runs America/St_Johns — UTC-3:30 in winter, UTC-2:30 on daylight
   time. It is one of the only half-hour offsets in North America and it is
   exactly the thing a generic build gets wrong. Times are stored as naive
   "HH:mm" wall-clock strings and always resolved against the venue timezone at
   read time, never against the visitor's clock or the server's.

   CLOSING PAST MIDNIGHT
   Thursday–Sunday service runs to 00:00. `closesNextDay` marks those rows so
   "open until midnight" does not evaluate as a zero-length window.
   ========================================================================== */

export const VENUE_TIMEZONE = 'America/St_Johns'

export const Hours: GlobalConfig = {
  slug: 'hours',
  label: 'Opening Hours',
  admin: {
    group: 'Settings',
    description: `All times are ${VENUE_TIMEZONE} wall-clock. Enter them exactly as they appear on the door.`,
  },
  access: { read: () => true },
  fields: [
    {
      name: 'services',
      type: 'array',
      label: 'Service windows',
      labels: { singular: 'Service', plural: 'Services' },
      admin: {
        description: 'One row for each service. If a day has brunch and dinner, add two rows for that day.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'day',
              type: 'select',
              required: true,
              admin: { width: '30%' },
              options: [
                { label: 'Monday', value: '1' },
                { label: 'Tuesday', value: '2' },
                { label: 'Wednesday', value: '3' },
                { label: 'Thursday', value: '4' },
                { label: 'Friday', value: '5' },
                { label: 'Saturday', value: '6' },
                { label: 'Sunday', value: '0' },
              ],
            },
            {
              name: 'service',
              type: 'select',
              required: true,
              defaultValue: 'dinner',
              admin: { width: '24%' },
              options: [
                { label: 'Brunch', value: 'brunch' },
                { label: 'Dinner', value: 'dinner' },
              ],
            },
            {
              name: 'opens',
              type: 'text',
              required: true,
              admin: { width: '23%', placeholder: '17:00', description: '24h, HH:mm' },
              validate: (v: unknown) =>
                typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v)
                  ? true
                  : 'Use 24-hour HH:mm, e.g. 17:00',
            },
            {
              name: 'closes',
              type: 'text',
              required: true,
              admin: { width: '23%', placeholder: '00:00', description: '24h, HH:mm' },
              validate: (v: unknown) =>
                typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v)
                  ? true
                  : 'Use 24-hour HH:mm, e.g. 00:00',
            },
          ],
        },
        {
          name: 'closesNextDay',
          type: 'checkbox',
          defaultValue: false,
          label: 'Closes after midnight',
          admin: {
            description: 'Tick this if you are still open after midnight. Without it the website will say you are closed while you are still serving.',
          },
        },
      ],
    },
    {
      name: 'exceptions',
      type: 'array',
      label: 'Holidays and one-off changes',
      admin: {
        description:
          'Use this for a single date — a holiday closure or a one-off change. It overrides the normal week.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'date',
              type: 'date',
              required: true,
              admin: { width: '40%', date: { pickerAppearance: 'dayOnly' } },
            },
            {
              name: 'closed',
              type: 'checkbox',
              defaultValue: true,
              label: 'Closed all day',
              admin: { width: '20%' },
            },
            {
              name: 'opens',
              type: 'text',
              admin: {
                width: '20%',
                placeholder: '17:00',
                condition: (_, siblingData) => !siblingData?.closed,
              },
            },
            {
              name: 'closes',
              type: 'text',
              admin: {
                width: '20%',
                placeholder: '22:00',
                condition: (_, siblingData) => !siblingData?.closed,
              },
            },
          ],
        },
        {
          name: 'note',
          type: 'text',
          admin: {
            description: 'Shown on the site, e.g. "Closed Christmas Day". Keep it short.',
          },
        },
      ],
    },
    {
      name: 'barWalkInOnly',
      type: 'checkbox',
      defaultValue: true,
      label: 'Bar seating is walk-in only',
      admin: {
        description:
          'Shown next to every booking link so nobody turns up expecting to reserve a bar stool.',
      },
    },
  ],
}
