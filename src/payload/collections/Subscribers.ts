import type { CollectionConfig } from 'payload'

/**
 * The owned audience.
 *
 * Right now every relationship this restaurant has is rented: OpenTable owns
 * the booking, Skip and Uber own the order, Shift4 owns the gift card. A list
 * they control is the one asset that compounds between redesigns.
 *
 * Personal data, so reads are authenticated. Unsubscribe is a stored state
 * rather than a delete, so a resubscribe cannot silently resurrect someone who
 * opted out.
 */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'status', 'createdAt'],
    group: 'Enquiries',
  },
  access: {
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'subscribed',
      options: [
        { label: 'Subscribed', value: 'subscribed' },
        { label: 'Unsubscribed', value: 'unsubscribed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'source',
      type: 'text',
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
