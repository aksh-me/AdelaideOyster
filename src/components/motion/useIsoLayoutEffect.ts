'use client'

import { useEffect, useLayoutEffect } from 'react'

/**
 * useLayoutEffect warns during SSR. This picks the correct hook per
 * environment so animation setup still runs before paint on the client, which
 * is what prevents a flash of the un-offset state.
 */
export const useIsoLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect
