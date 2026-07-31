import type { Metadata, Viewport } from 'next'
import { fontVariables } from '../fonts'
import { MotionProvider } from '@/components/motion/MotionProvider'
import { ScrollProgress } from '@/components/motion/ScrollProgress'
import { RouteTransition } from '@/components/motion/RouteTransition'
import { ViewTransitions } from '@/components/motion/ViewTransitions'
import { SiteHeader } from '@/components/nav/SiteHeader'
import { MobileActionBar } from '@/components/nav/MobileActionBar'
import { SiteFooter } from '@/components/SiteFooter'
import { JsonLd } from '@/components/JsonLd'
import { restaurantSchema } from '@/lib/schema'
import { getHours, getStatus, getHome } from '@/lib/content'
import { PALETTE } from '@/lib/palette'
import { VENUE } from '@/lib/venue'
import '@/styles/app.css'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'The Adelaide Oyster House · St. John’s',
    template: '%s · The Adelaide Oyster House',
  },
  description:
    'Fresh Atlantic oysters, small plates and cocktails on Water Street, St. John’s. Open seven nights.',
  openGraph: { type: 'website', locale: 'en_CA', siteName: VENUE.name },
  alternates: { canonical: '/' },
}

export const viewport: Viewport = {
  themeColor: PALETTE.ground,
  colorScheme: 'dark',
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [hours, status, home] = await Promise.all([getHours(), getStatus(), getHome()])

  const statusLabel = status.open
    ? `Open ${status.closesLabel ?? ''}`.trim()
    : status.opensLabel
      ? `Opens ${status.opensLabel}`
      : 'Closed'

  return (
    <html lang="en-CA" className={fontVariables}>
      <body className="paper">
        <div className="page">
          <MotionProvider>
            <ViewTransitions />
            <ScrollProgress />
            <SiteHeader statusLabel={statusLabel} isOpen={status.open} />
            <main>
              <RouteTransition>{children}</RouteTransition>
            </main>
            <SiteFooter />
            {/* Clearance so the docked bar never covers the last of the footer. */}
            <div aria-hidden="true" className="h-14 lg:hidden" />
            <MobileActionBar />
          </MotionProvider>
        </div>

        <JsonLd
          data={restaurantSchema({
            hours,
            siteUrl: SITE_URL,
            rating: home.rating,
            reviewCount: home.reviewCount,
          })}
        />
      </body>
    </html>
  )
}
