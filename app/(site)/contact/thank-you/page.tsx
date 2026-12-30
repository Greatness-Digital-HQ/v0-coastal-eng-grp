import type { Metadata } from "next"
import CegPage from "@/app/CegPage"
import { pageMetadata } from "@/app/seo"

// Only reached by sending a form, so it is kept out of search results and the sitemap.
export const metadata: Metadata = { ...pageMetadata("contactThanks"), robots: { index: false, follow: true } }

export default function ThankYouPage() {
  return <CegPage app="thank-you-app" label="Thank you page" />
}
