import type { Metadata } from "next"
import CegPage from "@/app/CegPage"
import { pageMetadata, breadcrumbJsonLd } from "@/app/seo"

export const metadata: Metadata = pageMetadata("services")

export default function ServicesPage() {
  const jsonLd = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ])
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CegPage app="services-overview-app" label="Services overview page" heroImage="/assets/hero-background.webp" />
    </>
  )
}
