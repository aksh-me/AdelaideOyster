import type { CollectionConfig } from 'payload'

/* ==========================================================================
   MENU ITEMS

   This collection exists to kill the JPEG. The current site ships its food
   and drink menus as image files, which means: invisible to search, invisible
   to AI answer engines, unreadable to screen readers, unusable at 5pm on a
   phone, and unchangeable without a designer.

   Every item here renders as real HTML text and feeds schema.org/Menu
   automatically. `available` is the 86 toggle — one tap, no republish.
   ========================================================================== */

export const MENU_SECTIONS = [
  { label: 'Raw Bar', value: 'raw-bar' },
  { label: 'Small Plates', value: 'small-plates' },
  { label: 'Handhelds', value: 'handhelds' },
  { label: 'Larger', value: 'larger' },
  { label: 'Sides', value: 'sides' },
  { label: 'Sweets', value: 'sweets' },
  { label: 'Cocktails', value: 'cocktails' },
  { label: 'Wine', value: 'wine' },
  { label: 'Beer', value: 'beer' },
  { label: 'Zero Proof', value: 'zero-proof' },
  { label: 'Brunch', value: 'brunch' },
] as const

export const MenuItems: CollectionConfig = {
  slug: 'menu-items',
  labels: { singular: 'Menu Item', plural: 'Menu Items' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'section', 'price', 'available'],
    description: 'The live menu. Untick "Available" and the dish disappears from the website straight away.',
    group: 'Menu',
  },
  access: { read: () => true },
  defaultSort: 'sortOrder',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '55%' } },
        {
          name: 'section',
          type: 'select',
          required: true,
          options: [...MENU_SECTIONS],
          admin: { width: '25%' },
        },
        {
          name: 'price',
          type: 'number',
          required: true,
          min: 0,
          admin: { width: '20%', description: 'CAD' },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      maxLength: 220,
      admin: {
        description: 'One short line. What is in it, not how it makes you feel.',
      },
    },
    {
      name: 'available',
      type: 'checkbox',
      defaultValue: true,
      label: 'Available',
      admin: { position: 'sidebar', description: 'Untick when you run out. Tick it again to bring it back.' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: 'Feature on homepage',
      admin: {
        position: 'sidebar',
        description: 'Homepage "The Cut" shows three. Extras are ignored.',
      },
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Lower sorts first within a section.' },
    },
    {
      name: 'dietary',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Vegetarian', value: 'vegetarian' },
        { label: 'Vegan', value: 'vegan' },
        { label: 'Gluten-free', value: 'gluten-free' },
        { label: 'Can be made GF', value: 'gf-optional' },
        { label: 'Contains shellfish', value: 'shellfish' },
        { label: 'Contains nuts', value: 'nuts' },
        { label: 'Spicy', value: 'spicy' },
      ],
      admin: {
        description:
          'Powers the menu filters. Allergen tags are advisory on the site and always paired with a "tell your server" line — never presented as a medical guarantee.',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Only for featured items. The menu itself is deliberately text-only — photographs of every dish is what template restaurant sites do.',
      },
    },
  ],
}
