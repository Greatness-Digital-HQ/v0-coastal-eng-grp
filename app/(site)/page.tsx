import type { Metadata } from "next"
import CegPage from "@/app/CegPage"
import { pageMetadata, organizationJsonLd, websiteJsonLd } from "@/app/seo"
import { getSiteContent } from "@/lib/content"

export const metadata: Metadata = pageMetadata("home")

export default async function HomePage() {
  const content = await getSiteContent()
  const { "@context": _context, ...organization } = organizationJsonLd(content?.contact) as Record<string, unknown>
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [organization, websiteJsonLd()],
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CegPage app="app" label="Homepage" heroImage="/assets/hero-dredge-rowena.webp" />
    </>
  )
}
