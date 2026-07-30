import type { CollectionConfig } from 'payload'

/**
 * Private-event enquiries.
 *
 * The highest-margin traffic the restaurant gets, and the current site has no
 * mechanism for it at all — no page, no form, nothing. Every enquiry currently
 * arrives as an unstructured email or not at all.
 *
 * Read access is authenticated only: these rows contain names, emails and
 * phone numbers of real people. The public API must never expose them.
 */
export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'eventDate', 'guests', 'status', 'createdAt'],
    group: 'Enquiries',
  },
  access: {
    // Submissions arrive through a Server Action using the local API, which
    // bypasses access control — so creation stays closed to the public API.
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'email', type: 'email', required: true, admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', admin: { width: '34%' } },
        {
          name: 'eventDate',
          type: 'date',
          admin: { width: '33%', date: { pickerAppearance: 'dayOnly' } },
        },
        { name: 'guests', type: 'number', min: 1, admin: { width: '33%' } },
      ],
    },
    {
      name: 'kind',
      type: 'select',
      defaultValue: 'group',
      options: [
        { label: 'Large group', value: 'group' },
        { label: 'Full buyout', value: 'buyout' },
        { label: 'Corporate', value: 'corporate' },
        { label: 'Something else', value: 'other' },
      ],
    },
    { name: 'message', type: 'textarea', maxLength: 2000 },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Replied', value: 'replied' },
        { label: 'Booked', value: 'booked' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'source',
      type: 'text',
      admin: { position: 'sidebar', readOnly: true, description: 'Page it came from.' },
    },
  ],
}
