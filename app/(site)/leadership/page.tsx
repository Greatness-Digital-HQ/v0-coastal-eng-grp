import type { Metadata } from "next"
import CegPage from "@/app/CegPage"
import { pageMetadata, breadcrumbJsonLd, leadersJsonLd } from "@/app/seo"
import { getSiteContent } from "@/lib/content"

export const metadata: Metadata = pageMetadata("leadership")

export default async function LeadershipPage() {
  const content = await getSiteContent()
  const people = leadersJsonLd(content?.leaders ?? [])
  const jsonLd = [...people.map((p) => ({ "@context": "https://schema.org", ...p })), breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Leadership", path: "/leadership" },
  ])]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CegPage app="leadership-app" label="Leadership page" />
    </>
  )
}
