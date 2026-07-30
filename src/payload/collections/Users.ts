import type { CollectionConfig } from 'payload'

/**
 * Staff accounts for the admin panel.
 *
 * Roles exist because the daily editor is a bartender on a phone, not a
 * developer: `staff` can toggle the board and 86 menu items but cannot delete
 * collections or edit site settings. Reducing what can be broken at 4pm on a
 * Friday is a design decision, not an afterthought.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
    group: 'Settings',
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'staff',
      options: [
        { label: 'Staff — board and menu only', value: 'staff' },
        { label: 'Manager — all content', value: 'manager' },
        { label: 'Admin — everything', value: 'admin' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}
