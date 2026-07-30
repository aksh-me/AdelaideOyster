/**
 * Renders a JSON-LD block.
 *
 * `<` is escaped even though nothing user-supplied reaches this today: menu
 * descriptions and tasting notes are CMS fields, and the day someone pastes
 * markup into one, an unescaped `</script>` inside JSON would close the tag
 * early and turn restaurant copy into executable HTML.
 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  )
}
