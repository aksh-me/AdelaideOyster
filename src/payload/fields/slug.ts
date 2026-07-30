import type { Field } from 'payload'

/**
 * Diacritic-safe slugify. Uses a Unicode property escape rather than a literal
 * combining-mark range so the source file stays free of invisible characters.
 * "Bélon" -> "belon", "Raspberry Point" -> "raspberry-point".
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * A sidebar slug field that fills itself from `sourceField` when left blank.
 * Editable, because a bartender should never be blocked by a URL — but never
 * required, because they should never have to think about one either.
 */
export function slugField(sourceField = 'name'): Field {
  return {
    name: 'slug',
    type: 'text',
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: `Auto-generated from ${sourceField} if left blank.`,
    },
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          if (typeof value === 'string' && value.length > 0) return slugify(value)
          const source = data?.[sourceField]
          return typeof source === 'string' ? slugify(source) : undefined
        },
      ],
    },
  }
}
