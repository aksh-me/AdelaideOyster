import type { CollectionConfig } from 'payload'
import { slugField } from '../fields/slug'

/* ==========================================================================
   OYSTERS — the merroir model

   This is the signature collection. It powers three surfaces from one record:
     1. the live Raw Bar board on /raw-bar
     2. the interactive merroir map (lat/lng)
     3. the guided finder (salinity / sweetness / minerality axes)
     4. the homepage "Tonight" teaser

   DESIGN CONSTRAINT THAT DROVE THIS SCHEMA
   A bartender opening at 4pm must be able to set tonight's board in under a
   minute, on a phone. So `available` is the only field anyone touches daily —
   everything else is written once when a varietal is first stocked and then
   left alone. The admin list view is configured to make that toggle the
   fastest thing on screen.
   ========================================================================== */

export const Oysters: CollectionConfig = {
  slug: 'oysters',
  labels: { singular: 'Oyster', plural: 'Oysters' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'farm', 'region', 'available', 'housePick'],
    description:
      'This is the list for tonight. Tick or untick “On the board tonight” — that is the only thing that changes day to day.',
    group: 'Raw Bar',
  },
  access: {
    read: () => true,
  },
  defaultSort: '-housePick',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: { width: '60%', placeholder: 'Beau Soleil' },
        },
        {
          name: 'price',
          type: 'number',
          required: true,
          min: 0,
          admin: { width: '40%', description: 'Price per oyster, CAD.' },
        },
      ],
    },
    slugField('name'),

    /* --- The daily controls. Sidebar so they are always reachable. ------- */
    {
      name: 'available',
      type: 'checkbox',
      defaultValue: false,
      label: 'On the board tonight',
      admin: {
        position: 'sidebar',
        description: 'Tick this when it is on ice. Untick it when it runs out.',
      },
    },
    {
      name: 'housePick',
      type: 'checkbox',
      defaultValue: false,
      label: 'House pick',
      admin: {
        position: 'sidebar',
        description: 'Marks it as one you would recommend first.',
      },
    },

    /* --- Provenance ------------------------------------------------------ */
    {
      type: 'collapsible',
      label: 'Where it comes from',
      admin: { initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'farm',
              type: 'text',
              required: true,
              admin: { width: '50%', placeholder: 'Beausoleil Oyster Farm' },
            },
            {
              name: 'region',
              type: 'select',
              required: true,
              admin: { width: '50%' },
              options: [
                { label: 'Newfoundland & Labrador', value: 'nl' },
                { label: 'Prince Edward Island', value: 'pe' },
                { label: 'New Brunswick', value: 'nb' },
                { label: 'Nova Scotia', value: 'ns' },
                { label: 'Québec', value: 'qc' },
                { label: 'British Columbia', value: 'bc' },
                { label: 'Other', value: 'other' },
              ],
            },
          ],
        },
        {
          name: 'localGrown',
          type: 'checkbox',
          defaultValue: false,
          label: 'Newfoundland-grown',
          admin: {
            description:
              'Flags the provenance claim — we were the first restaurant in the province to serve locally grown oysters.',
          },
        },
        /* Stored as plain lat/lng rather than a `point` field: the SQLite
           adapter has no spatial type, and Mapbox wants [lng, lat] anyway.
           Portable to Postgres without a migration. */
        {
          type: 'row',
          fields: [
            {
              name: 'lat',
              type: 'number',
              required: true,
              min: -90,
              max: 90,
              admin: { width: '50%', step: 0.0001, description: 'Latitude' },
            },
            {
              name: 'lng',
              type: 'number',
              required: true,
              min: -180,
              max: 180,
              admin: { width: '50%', step: 0.0001, description: 'Longitude' },
            },
          ],
        },
      ],
    },

    /* --- Taste axes ------------------------------------------------------
       These three drive the guided finder query and render as brass hairline
       meters on the board. 1–5 because that is the granularity staff can
       actually assign consistently; a 1–10 scale produces noise.
       ------------------------------------------------------------------ */
    {
      type: 'collapsible',
      label: 'What it tastes like',
      admin: { initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'salinity',
              type: 'number',
              required: true,
              min: 1,
              max: 5,
              defaultValue: 3,
              admin: { width: '33%', description: '1 = mild, 5 = very salty' },
            },
            {
              name: 'sweetness',
              type: 'number',
              required: true,
              min: 1,
              max: 5,
              defaultValue: 3,
              admin: { width: '33%', description: '1 lean · 5 sweet' },
            },
            {
              name: 'minerality',
              type: 'number',
              required: true,
              min: 1,
              max: 5,
              defaultValue: 3,
              admin: { width: '34%', description: '1 soft · 5 sharp and stony' },
            },
          ],
        },
        {
          name: 'size',
          type: 'select',
          required: true,
          defaultValue: 'standard',
          options: [
            { label: 'Petite', value: 'petite' },
            { label: 'Cocktail', value: 'cocktail' },
            { label: 'Standard', value: 'standard' },
            { label: 'Large', value: 'large' },
          ],
        },
        {
          name: 'tastingNote',
          type: 'textarea',
          required: true,
          maxLength: 180,
          admin: {
            description:
              'One or two sentences, in the room’s voice. Dry, specific, never florid. 180 characters hard cap so the board stays scannable.',
          },
        },
        {
          name: 'shellNotes',
          type: 'text',
          admin: {
            description: 'Optional — shell shape, cup depth, appearance.',
          },
        },
      ],
    },
  ],
}
