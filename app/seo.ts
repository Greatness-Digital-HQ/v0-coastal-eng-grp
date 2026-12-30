import type { Metadata } from "next"

// Sitewide SEO constants and per-route metadata.
//
// Titles and descriptions follow the client edit package (Section 19-A: every
// page has one unique, descriptive title and one unique meta description).
//
// The launch domain, confirmed by Kevin Reinhard and Zeth on Dec 30, 2026:
// the new site goes live on coastalengineeringgroup.com. The old domain
// (coastalengineeringllc.com) forwards here at the domain level in Vercel, and
// its old page addresses are mapped in next.config.mjs. The v0/Vercel preview
// host must never be canonical (Section 19-A).
export const SITE = "https://www.coastalengineeringgroup.com"
export const ORG_ID = `${SITE}/#organization`
export const ORG_NAME = "Coastal Engineering Group"
export const PHONE = "+1-845-328-3178"
const LOGO = `${SITE}/assets/logo-horizontal-highres.png`
export const WEBSITE_ID = `${SITE}/#website`
export const DEFAULT_EMAIL = "info@coastalengineeringgroup.com"

// Licensed states (mirrors LICENSED_STATES in /public/ceg/data.jsx), used for
// schema areaServed. Keep the two lists in sync.
export const LICENSED_STATES = [
  "Maine", "New York", "Connecticut", "New Jersey", "Pennsylvania", "Delaware",
  "Maryland", "Virginia", "North Carolina", "South Carolina", "Georgia", "Florida", "Ohio",
]

/** The five services, by name, for schema knowsAbout. */
const SERVICE_NAMES = ["Marine Construction", "Marine Engineering", "Dredging", "Underwater Inspections", "Commercial Diving"]

const SOCIAL_DEFAULTS = [
  "https://www.linkedin.com/company/coastal-engineering-llc/",
  "https://www.facebook.com/coastalengineeringllc/",
  "https://www.instagram.com/coastalengineeringllc/",
]

type PageSeo = { title: string; description: string; path: string }

/** Share image for pages without their own (1200x630, from the homepage hero). */
export const DEFAULT_SHARE_IMAGE = "/og-default.jpg"

/** Twitter/X card; it falls back to the Open Graph title, description and image. */
export function twitterCard(image: string = DEFAULT_SHARE_IMAGE): Metadata["twitter"] {
  return { card: "summary_large_image", images: [image] }
}

export const PAGE_SEO = {
  home: {
    title: "Coastal Engineering Group | Marine Construction, Dredging & Engineering",
    description:
      "Commercial diving, dredging, marine construction, marine engineering, salvage and underwater inspections throughout the United States.",
    path: "/",
  },
  about: {
    title: "About Coastal Engineering Group | Marine Infrastructure Contractor",
    description:
      "Veteran-owned marine contractor and engineering firm: construction, dredging, commercial diving, underwater inspection and waterfront engineering.",
    path: "/about",
  },
  leadership: {
    title: "Leadership | Coastal Engineering Group",
    description:
      "Meet the leadership of Coastal Engineering Group, a veteran-owned marine construction, engineering, dredging and commercial diving company.",
    path: "/leadership",
  },
  services: {
    title: "Marine Construction, Engineering, Dredging & Diving Services | Coastal",
    description:
      "Marine construction, marine engineering, dredging, underwater inspections and commercial diving: five self-performed services, one accountable team.",
    path: "/services",
  },
  markets: {
    title: "Markets We Serve | Coastal Engineering Group",
    description:
      "Federal & defense, bridges & transportation, ports & waterfronts, water & wastewater, dams and energy & industrial clients served by Coastal Engineering Group.",
    path: "/markets",
  },
  safetyQuality: {
    title: "Marine Construction Safety & Quality | Coastal Engineering Group",
    description:
      "Marine, diving and construction safety planning, quality control, documentation, training and project-specific compliance for complex waterfront work.",
    path: "/safety-quality",
  },
  federal: {
    title: "Federal Marine Contractor & Engineering Firm | Coastal",
    description:
      "Veteran-owned marine construction, dredging, commercial diving, underwater inspection and engineering support for federal agencies and prime contractors.",
    path: "/markets/federal",
  },
  projects: {
    title: "Marine Construction, Dredging & Diving Projects | Coastal",
    description:
      "Selected marine infrastructure projects in construction, dredging, engineering, underwater inspection and commercial diving throughout the Eastern U.S.",
    path: "/projects/featured-work",
  },
  careers: {
    title: "Marine Construction, Engineering & Diving Careers | Coastal",
    description:
      "Current openings for commercial divers, dive supervisors, engineers, estimators and project managers at Coastal Engineering Group.",
    path: "/careers",
  },
  news: {
    title: "Coastal News & Industry Insights | Coastal Engineering Group",
    description:
      "Project news, company updates and technical insights on marine construction, dredging, underwater inspection, engineering and commercial diving.",
    path: "/insights/news",
  },
  contact: {
    title: "Contact Coastal Engineering Group | Discuss a Marine Project",
    description:
      "Contact Coastal Engineering Group regarding marine construction, dredging, engineering, commercial diving, teaming, emergency response or careers.",
    path: "/contact",
  },
  // Shown after either form is sent. Not for search results: see its page.tsx.
  contactThanks: {
    title: "Thank You | Coastal Engineering Group",
    description: "Your message to Coastal Engineering Group has been received.",
    path: "/contact/thank-you",
  },
} satisfies Record<string, PageSeo>

export function pageMetadata(key: keyof typeof PAGE_SEO): Metadata {
  const p = PAGE_SEO[key]
  const url = `${SITE}${p.path}`
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: url },
    openGraph: {
      title: p.title,
      description: p.description,
      url,
      siteName: ORG_NAME,
      type: "website",
      images: [{ url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630, alt: ORG_NAME }],
    },
    twitter: twitterCard(),
  }
}

/** Metadata for a detail page built from content data rather than a fixed map. */
export function detailMetadata(opts: {
  title: string
  description: string
  path: string
  type?: "article" | "website"
  /** Share image (a site path or full URL). */
  image?: string
}): Metadata {
  const url = `${SITE}${opts.path}`
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      siteName: ORG_NAME,
      type: opts.type ?? "website",
      images: [opts.image ? { url: opts.image } : { url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630, alt: ORG_NAME }],
    },
    twitter: twitterCard(opts.image || DEFAULT_SHARE_IMAGE),
  }
}

/** "<page> | Coastal Engineering Group", with a shorter ending when Google would cut it off. */
export function pageTitle(name: string): string {
  const options = [`${name} | ${ORG_NAME}`, `${name} | Coastal`]
  return options.find((t) => t.length <= 65) ?? name
}

/** Trims a long summary to what search results show, at a sentence or word end. */
export function metaDescription(text: string, max = 160): string {
  const t = text.trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max)
  const sentence = cut.search(/[.!?](?=\s[^.!?]*$)/)
  if (sentence >= 90) return cut.slice(0, sentence + 1)
  return `${t.slice(0, max - 1).replace(/[\s,;:]+\S*$/, "")}…`
}

/** Structured data for a news article. */
export function articleJsonLd(a: { slug: string; title: string; description: string; image?: string; date?: string }): object {
  const url = `${SITE}/insights/news/${a.slug}`
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.title,
    description: a.description,
    ...(a.date && { datePublished: a.date }),
    ...(a.image && { image: [new URL(a.image, SITE).href] }),
    mainEntityOfPage: url,
    author: { "@type": "Organization", "@id": ORG_ID, name: ORG_NAME, url: SITE },
    publisher: { "@type": "Organization", "@id": ORG_ID, name: ORG_NAME, logo: { "@type": "ImageObject", url: LOGO } },
  }
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: `${SITE}${t.path}`,
    })),
  }
}

/** Contact details the dashboard can override (Site info page). */
export type OrgContact = { email?: string | null; phone?: string | null; linkedin?: string | null; facebook?: string | null; instagram?: string | null }

/**
 * The company, as one schema node with a stable @id. Every page that mentions
 * the company points at this @id, so search engines read one consistent
 * record. Pass the dashboard's contact details when they're at hand.
 */
export function organizationJsonLd(contact?: OrgContact | null): object {
  const sameAs = contact
    ? [contact.linkedin, contact.facebook, contact.instagram].filter((u): u is string => Boolean(u))
    : SOCIAL_DEFAULTS
  const telephone = contact?.phone ? `+1-${contact.phone.replace(/^\+?1[-. ]?/, "")}` : PHONE
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "GeneralContractor"],
    "@id": ORG_ID,
    name: ORG_NAME,
    url: SITE,
    logo: { "@type": "ImageObject", url: LOGO },
    image: `${SITE}${DEFAULT_SHARE_IMAGE}`,
    telephone,
    email: contact?.email || DEFAULT_EMAIL,
    description: PAGE_SEO.home.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: "1 Schradin Hill",
      addressLocality: "Greenwood Lake",
      addressRegion: "NY",
      postalCode: "10925",
      addressCountry: "US",
    },
    location: {
      "@type": "Place",
      name: "Northern Florida Facility",
      address: {
        "@type": "PostalAddress",
        streetAddress: "1801 E 30th Street",
        addressLocality: "Jacksonville",
        addressRegion: "FL",
        postalCode: "32206",
        addressCountry: "US",
      },
    },
    areaServed: LICENSED_STATES.map((name) => ({ "@type": "State", name })),
    knowsAbout: SERVICE_NAMES,
    sameAs,
  }
}

/** The site itself, published by the company. */
export function websiteJsonLd(): object {
  return { "@type": "WebSite", "@id": WEBSITE_ID, url: SITE, name: ORG_NAME, inLanguage: "en-US", publisher: { "@id": ORG_ID } }
}

/** A page of a given schema type (AboutPage, ContactPage...) that is about the company. */
export function webPageJsonLd(type: string, key: keyof typeof PAGE_SEO): object {
  const p = PAGE_SEO[key]
  const url = `${SITE}${p.path}`
  return { "@context": "https://schema.org", "@type": type, "@id": `${url}#webpage`, url, name: p.title, description: p.description, isPartOf: { "@id": WEBSITE_ID }, about: { "@id": ORG_ID } }
}

/** Leadership as Person nodes that work for the company. */
export function leadersJsonLd(leaders: { name: string; title: string; image: string | null }[]): object[] {
  return leaders.map((l) => ({
    "@type": "Person",
    name: l.name,
    jobTitle: l.title,
    ...(l.image && { image: new URL(l.image, SITE).href }),
    worksFor: { "@id": ORG_ID },
  }))
}
