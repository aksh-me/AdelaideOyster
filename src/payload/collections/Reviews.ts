import type { CollectionConfig } from 'payload'

/* ==========================================================================
   REVIEWS

   THIS COLLECTION SHIPS EMPTY, ON PURPOSE.

   Every other collection in this project is seeded with reconstructed content
   so the spec build has something to render. This one is not, and will not be:
   inventing customer quotes for a real, named, operating restaurant produces
   fabricated testimonials attributed to real members of the public. That is
   not a placeholder, it is a fake review — and it would be indistinguishable
   from the real thing the moment this site reached a domain.

   So the Proof section renders from verifiable aggregate data (a rating and a
   review count, with the source and the date it was checked) and stays honest
   about having no pull-quotes until real ones are entered here, each with an
   attribution and a link back to the original.
   ========================================================================== */

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  labels: { singular: 'Review Quote', plural: 'Review Quotes' },
  admin: {
    useAsTitle: 'author',
    defaultColumns: ['author', 'source', 'published'],
    description:
      'Real quotes only, each with a link to the original. Never write these — copy them.',
    group: 'Content',
  },
  access: { read: () => true },
  fields: [
    {
      name: 'quote',
      type: 'textarea',
      required: true,
      maxLength: 240,
      admin: {
        description:
          'Verbatim excerpt. Trim for length with an ellipsis if you must, but never reword — an edited quote attributed to a named person is a fabrication.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'author',
          type: 'text',
          required: true,
          admin: {
            width: '50%',
            description: 'As published on the source, e.g. "Sarah M."',
          },
        },
        {
          name: 'source',
          type: 'select',
          required: true,
          admin: { width: '50%' },
          options: [
            { label: 'Google', value: 'google' },
            { label: 'Tripadvisor', value: 'tripadvisor' },
            { label: 'Yelp', value: 'yelp' },
            { label: 'OpenTable', value: 'opentable' },
            { label: 'Press', value: 'press' },
          ],
        },
      ],
    },
    {
      name: 'sourceUrl',
      type: 'text',
      required: true,
      admin: {
        description:
          'Direct link to the original review. Required — a quote nobody can verify does not go on the site.',
      },
      validate: (v: unknown) =>
        typeof v === 'string' && /^https?:\/\/.+/i.test(v)
          ? true
          : 'Must be a full URL beginning with http(s)://',
    },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
  ],
}
