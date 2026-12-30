import { notFound } from "next/navigation"

/** Any address without a page: a 404 in the site's own design (../not-found.tsx). */
export default function UnknownPage() {
  notFound()
}
