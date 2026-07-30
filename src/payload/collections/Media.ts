import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true },
  admin: { group: 'Content' },
  upload: {
    staticDir: 'media',
    // Crops match the layout system: hero is a wide cinematic band, editorial
    // is a tall magazine crop, card is the raw bar / menu thumbnail.
    imageSizes: [
      { name: 'thumb', width: 400, height: 400, position: 'centre' },
      { name: 'card', width: 800, height: 1000, position: 'centre' },
      { name: 'editorial', width: 1400, height: 1750, position: 'centre' },
      { name: 'wide', width: 2400, height: 1350, position: 'centre' },
    ],
    formatOptions: { format: 'webp', options: { quality: 82 } },
    // Video is accepted so the Room band's footage is client-uploadable. Payload
    // does not transcode — a production build routes video through Mux instead,
    // and this stays the path for short, already-compressed loops.
    mimeTypes: ['image/*', 'video/mp4', 'video/webm'],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: {
        description:
          'Describe what is actually in the frame. Required — an image without alt text cannot be published.',
      },
    },
    {
      name: 'credit',
      type: 'text',
      admin: {
        description:
          'Photographer or source. Required in practice for anything not shot in-house — this is the licensing paper trail.',
      },
    },
    {
      name: 'licence',
      type: 'select',
      defaultValue: 'unknown',
      options: [
        { label: 'Owned by the restaurant', value: 'owned' },
        { label: 'Commissioned (licence on file)', value: 'commissioned' },
        { label: 'Unsplash / Pexels (commercial use permitted)', value: 'free-commercial' },
        { label: 'Unverified — DO NOT PUBLISH', value: 'unknown' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Spec build sources imagery from mixed places. Anything left "Unverified" must be replaced before this site goes to a real domain.',
      },
    },
  ],
}
