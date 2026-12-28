import type { Metadata } from "next"
import { twitterCard } from "@/app/seo"

// NOTE: confirm the canonical production domain — using the email domain for now.
const SITE = "https://www.coastalengineeringgroup.com"
const ORG_ID = `${SITE}/#organization`
const ORG_NAME = "Coastal Engineering Group"
const PHONE = "+1-845-328-3178"

// Mirrors LICENSED_STATES in /public/ceg/data.jsx — used for schema areaServed.
// Keep the two lists in sync. (Count pending client confirmation: 12 vs 13 / Ohio.)
const STATES = [
  "Maine", "New York", "Connecticut", "New Jersey", "Pennsylvania", "Delaware",
  "Maryland", "Virginia", "North Carolina", "South Carolina", "Georgia", "Florida", "Ohio",
]

type ServiceSeo = {
  slug: string
  /** Hero photo, preloaded; must match heroImg in public/ceg/service-app.jsx. */
  heroImage: string
  name: string
  serviceType: string
  metaTitle: string
  metaDescription: string
  schemaDescription: string
}

export const SERVICE_SEO: Record<string, ServiceSeo> = {
  construction: {
    slug: "marine-construction",
    heroImage: "/assets/marine-engineering.webp",
    name: "Marine Construction",
    serviceType: "Marine Construction",
    metaTitle: "Marine Construction Contractor | Eastern U.S. | Coastal Engineering Group",
    metaDescription:
      "Marine construction, waterfront rehabilitation, pile and concrete repair, bulkheads, outfalls, intakes, scour protection and emergency marine work.",
    schemaDescription:
      "Construction, rehabilitation, and repair of waterfront and submerged infrastructure — piers, docks and wharves; bulkheads, seawalls and sheet-pile structures; pile installation and repair; bridge and structural rehabilitation above and below water; cofferdams, dewatering and construction access; intakes, outfalls and submerged utility crossings; erosion control and scour protection; dam, gate and lock rehabilitation; and marine demolition and emergency repairs throughout the United States.",
  },
  engineering: {
    slug: "engineering",
    heroImage: "/assets/marine-engineering-field.webp",
    name: "Marine Engineering",
    serviceType: "Marine Engineering",
    metaTitle: "Marine & Waterfront Engineering | Coastal Engineering Group",
    metaDescription:
      "Waterfront engineering, structural evaluation, repair design, construction engineering, lift planning and QA/QC support for marine infrastructure.",
    schemaDescription:
      "Structural evaluation and rehabilitation design, repair design and documentation, construction engineering, access, rigging and lift planning, field observation and QA/QC including USACE construction quality management support, and bid and preconstruction support throughout the United States.",
  },
  dredging: {
    slug: "dredging",
    heroImage: "/assets/dredging-rowena.webp",
    name: "Dredging",
    serviceType: "Dredging",
    metaTitle: "Dredging Contractor | Channels & Sediment | Coastal Engineering Group",
    metaDescription:
      "Mechanical and hydraulic dredging, sediment management, dewatering, handling, disposal coordination, bathymetric support and waterway maintenance.",
    schemaDescription:
      "Mechanical and hydraulic dredging for channels, basins, lagoons, waterfront facilities and environmental applications — maintenance and capital dredging, environmental and residuals dredging, sediment handling, separation and dewatering, barge, truck, pipeline and disposal coordination, debris and obstruction removal, bathymetric survey coordination and quantity tracking, and turbidity, containment and water-treatment controls throughout the Eastern United States.",
  },
  inspections: {
    slug: "inspections",
    heroImage: "/assets/underwater-inspections.webp",
    name: "Underwater Inspections",
    serviceType: "Underwater Inspection",
    metaTitle: "Underwater Inspections | Bridges, Dams & Waterfront | Coastal",
    metaDescription:
      "Underwater inspections of bridges, dams, piers, outfalls and utilities by PE divers and ADCI-certified teams, with ROV, sonar and detailed reporting.",
    schemaDescription:
      "Underwater inspection and condition assessment of bridges, culverts, dams, piers, seawalls, intakes and outfalls by PE-led dive teams, with ROV inspection, scanning and sonar, hydrographic surveying, confined space inspection, utility locating and detailed reporting throughout the United States.",
  },
  diving: {
    slug: "diving",
    heroImage: "/assets/commercial-diving.webp",
    name: "Commercial Diving",
    serviceType: "Commercial Diving",
    metaTitle: "Commercial Diving Contractor | Coastal Engineering Group",
    metaDescription:
      "Surface-supplied commercial diving for all aspects of underwater operations: construction, repair, welding, confined space, hazmat and water tank work.",
    schemaDescription:
      "Surface-supplied commercial diving for all aspects of underwater operations, including underwater construction and repair, welding and concrete placement, confined space and hazmat diving, water tank services and work in sensitive environments throughout the United States.",
  },
}

export function serviceMetadata(key: string): Metadata {
  const s = SERVICE_SEO[key]
  if (!s) return {}
  const url = `${SITE}/services/${s.slug}`
  return {
    title: s.metaTitle,
    description: s.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: s.metaTitle,
      description: s.metaDescription,
      url,
      siteName: ORG_NAME,
      type: "website",
      images: [{ url: s.heroImage }],
    },
    twitter: twitterCard(s.heroImage),
  }
}

export function serviceJsonLd(key: string): object | null {
  const s = SERVICE_SEO[key]
  if (!s) return null
  const url = `${SITE}/services/${s.slug}`
  const areaServed = STATES.map((name) => ({ "@type": "State", name }))
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: ORG_NAME,
        url: SITE,
        telephone: PHONE,
        areaServed,
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: s.name,
        serviceType: s.serviceType,
        description: s.schemaDescription,
        url,
        provider: { "@id": ORG_ID },
        areaServed,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: s.name, item: url },
        ],
      },
    ],
  }
}

export function serviceHeroImage(key: string): string | undefined {
  return SERVICE_SEO[key]?.heroImage
}
