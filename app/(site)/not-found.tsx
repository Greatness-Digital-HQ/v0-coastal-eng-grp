import type { Metadata } from "next"

export const metadata: Metadata = { title: "Page Not Found | Coastal Engineering Group" }

const LINKS = [
  { href: "/services", label: "Services" },
  { href: "/projects/featured-work", label: "Projects" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
]

export default function NotFound() {
  return (
    <main className="ceg-404">
      <a href="/">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/logo-horizontal-highres.png" alt="Coastal Engineering Group home" />
      </a>
      <h1>We can&apos;t find that page</h1>
      <p>It may have moved, or the address may be mistyped.</p>
      <a className="ceg-404-home" href="/">Go to the homepage</a>
      <nav aria-label="Popular pages">
        {LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
      </nav>
    </main>
  )
}
