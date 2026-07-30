import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'
import { PageHeader } from '@/components/PageHeader'
import { MenuBoard } from '@/components/menu/MenuBoard'
import { JsonLd } from '@/components/JsonLd'
import { menuSchema } from '@/lib/schema'
import { MENU_SECTIONS } from '@/payload/collections/MenuItems'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Menu',
  description:
    'Oysters, small plates, handhelds and cocktails. The full menu at The Adelaide Oyster House, Water Street, St. John’s.',
}

const SECTION_LABELS: Record<string, string> = Object.fromEntries(
  MENU_SECTIONS.map((s) => [s.value, s.label]),
)

export default async function MenuPage() {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'menu-items',
    where: { available: { equals: true } },
    sort: 'sortOrder',
    limit: 300,
    depth: 0,
  })

  const items = res.docs
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  return (
    <>
      <JsonLd
        data={menuSchema({
          items: items as Parameters<typeof menuSchema>[0]['items'],
          siteUrl,
          sectionLabels: SECTION_LABELS,
        })}
      />

      <PageHeader
        eyebrow="Menu"
        title="Everything, in words."
        lede="It changes. Anything sold out for the night comes off this page rather than quietly staying on it."
      />

      <div style={{ marginTop: '2.5rem' }}>
        <MenuBoard
          items={items as Parameters<typeof MenuBoard>[0]['items']}
          sectionLabels={SECTION_LABELS}
          sectionOrder={MENU_SECTIONS.map((s) => s.value)}
        />
      </div>
    </>
  )
}
