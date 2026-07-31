/**
 * Site routes, in nav order.
 *
 * Deliberately NOT exported from SiteNav.tsx. That file is a `'use client'`
 * module, and every export from a client module is replaced with a client
 * *reference* when a Server Component imports it — so `ROUTES.map` arrives as
 * a proxy and throws at render. Plain data shared across the boundary has to
 * live in a module with no directive.
 */
export const ROUTES = [
  { href: '/menu', label: 'Menu' },
  { href: '/raw-bar', label: 'Raw Bar' },
  { href: '/story', label: 'Our Story' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/private-events', label: 'Private Events' },
  { href: '/visit', label: 'Visit' },
  { href: '/contact', label: 'Contact' },
] as const
