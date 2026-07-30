import type { GlobalConfig } from 'payload'

/**
 * Homepage copy and media.
 *
 * The thesis lives here rather than in the component because it is the line
 * most likely to be argued over, and a copy change should not require a
 * developer. Character caps are enforced at the field level — the design
 * breaks if the thesis runs to a paragraph, so the CMS refuses one.
 */
export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Homepage',
  admin: { group: 'Content' },
  access: { read: () => true },
  fields: [
    {
      type: 'collapsible',
      label: '02 — The Room',
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'roomVideo',
          type: 'upload',
          relationTo: 'media',
          label: 'Room footage',
          admin: {
            description:
              'Short muted loop — shucking, ice, a pour, the room. Under 12 seconds. Leave empty and the band renders its designed placeholder instead of a black box.',
          },
        },
        {
          name: 'roomPoster',
          type: 'upload',
          relationTo: 'media',
          label: 'Poster frame',
          admin: {
            description:
              'Painted before the video loads, so the band never costs anything against page speed. Strongly recommended whenever footage is set.',
          },
        },
        {
          name: 'roomCaption',
          type: 'text',
          maxLength: 60,
          defaultValue: 'Thursday, 9:40pm',
          admin: { description: 'Small caption over the band. Specific beats poetic.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: '03 — The Thesis',
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'thesis',
          type: 'text',
          required: true,
          maxLength: 90,
          defaultValue: 'We shuck. You sit. It gets loud.',
          admin: {
            description:
              'The headline statement. Hard cap of 90 characters — this is set at display size and a paragraph will break the composition.',
          },
        },
        {
          name: 'thesisBody',
          type: 'textarea',
          maxLength: 320,
          admin: {
            description:
              'Two or three sentences underneath. Dry, specific, no "nestled", no "culinary journey".',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: '07 — Proof',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'rating',
              type: 'number',
              min: 0,
              max: 5,
              defaultValue: 4.5,
              admin: { width: '25%', step: 0.1 },
            },
            {
              name: 'reviewCount',
              type: 'number',
              min: 0,
              defaultValue: 1722,
              admin: { width: '25%' },
            },
            {
              name: 'ratingSource',
              type: 'text',
              defaultValue: 'Restaurant Guru',
              admin: { width: '25%' },
            },
            {
              name: 'ratingCheckedOn',
              type: 'date',
              admin: {
                width: '25%',
                date: { pickerAppearance: 'dayOnly' },
                description: 'Shown on the site so a stale number is visible.',
              },
            },
          ],
        },
        {
          name: 'ratingSourceUrl',
          type: 'text',
          admin: {
            description:
              'Linked from the rating so the claim is checkable. An unsourced rating on a restaurant site is marketing, not proof.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: '04 — Tonight',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'rawBarIntro',
          type: 'text',
          maxLength: 140,
          defaultValue: 'Whatever came in today, on ice, until it runs out.',
          admin: { description: 'One line above the board.' },
        },
      ],
    },
  ],
}
