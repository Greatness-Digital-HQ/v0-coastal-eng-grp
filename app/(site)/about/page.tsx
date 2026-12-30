import type { Metadata } from "next"
import CegPage from "@/app/CegPage"
import { pageMetadata, breadcrumbJsonLd, webPageJsonLd } from "@/app/seo"

export const metadata: Metadata = pageMetadata("about")

export default function AboutPage() {
  const jsonLd = [webPageJsonLd("AboutPage", "about"), breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ])]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CegPage app="about-app" label="About page" heroImage="/assets/about-hero-bg.webp" />
    </>
  )
}
