import type { CollectionConfig } from 'payload'
import { slugField } from '../fields/slug'

/**
 * Events and announcements — the thing the current site has no mechanism for
 * at all. Feeds the /private-events page and any "what's on" surfacing.
 */
export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'startsAt', 'kind', 'published'],
    group: 'Content',
  },
  access: { read: () => true },
  defaultSort: 'startsAt',
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    {
      type: 'row',
      fields: [
        {
          name: 'kind',
          type: 'select',
          required: true,
          defaultValue: 'event',
          admin: { width: '50%' },
          options: [
            { label: 'Event', value: 'event' },
            { label: 'Announcement', value: 'announcement' },
            { label: 'Seasonal menu', value: 'seasonal' },
          ],
        },
        {
          name: 'startsAt',
          type: 'date',
          required: true,
          admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } },
        },
      ],
    },
    { name: 'summary', type: 'textarea', maxLength: 240 },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
  ],
}
