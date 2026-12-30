import type { Metadata } from "next"
import CegPage from "@/app/CegPage"
import { pageMetadata, breadcrumbJsonLd, webPageJsonLd } from "@/app/seo"

export const metadata: Metadata = pageMetadata("contact")

export default function ContactPage() {
  const jsonLd = [webPageJsonLd("ContactPage", "contact"), breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ])]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CegPage app="bid-app" label="Contact page" />
    </>
  )
}
