import { Hero } from '@/components/home/Hero'
import { ProofBar } from '@/components/home/ProofBar'
import { BoardList } from '@/components/home/BoardList'
import { DishGrid, RoomBand, StoryTeaser, EventsBand, FindUs } from '@/components/home/Sections'
import { getStatus, getBoard, getHome, getFeaturedMenu, getHours } from '@/lib/content'
import { directionsUrl } from '@/lib/venue'
import { image } from '@/lib/images'
import type { BoardOyster } from '@/lib/rawbar'

/** Status crosses a service boundary by the minute; a stale "open" is a lie. */
export const revalidate = 60

export default async function HomePage() {
  const [status, board, home, featured, hours] = await Promise.all([
    getStatus(),
    getBoard(),
    getHome(),
    getFeaturedMenu(3),
    getHours(),
  ])

  const oysters = board as BoardOyster[]

  return (
    <>
      {/* 01 */}
      <Hero
        status={status}
        varietals={oysters.map((o) => o.name)}
        imageUrl={image('hero').src}
        imageAlt={image('hero').alt}
      />

      {/* 02 */}
      <ProofBar
        rating={home.rating}
        reviewCount={home.reviewCount}
        source={home.ratingSource}
      />

      {/* 03 */}
      <BoardList oysters={oysters} />

      {/* 04 */}
      <DishGrid dishes={featured as Parameters<typeof DishGrid>[0]['dishes']} />

      {/* 05 */}
      <RoomBand caption={home.roomCaption} />

      {/* 06 */}
      <StoryTeaser localGrown={oysters.filter((o) => o.localGrown).map((o) => o.name)} />

      {/* 07 */}
      <EventsBand />

      {/* 08 */}
      <FindUs
        status={status}
        services={hours.services ?? []}
        directionsHref={directionsUrl(null)}
      />
    </>
  )
}
