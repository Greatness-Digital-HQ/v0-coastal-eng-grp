// Metadata source for the two detail-page templates and the sitemap.
//
// Projects and articles come from the dashboard (lib/content.ts). The lists
// below are the fallback for when the database can't be reached, and mirror
// the built-in copies in /public/ceg/data.jsx and /public/ceg/news-data.jsx.
//
// Projects were rebuilt in Dec 2026 from Coastal's previous website.
// ⚠ PROVENANCE: the dated announcements below were authored during the original
// v0 prototype build and have NOT been confirmed by Coastal. Verify each one,
// or remove it, before launch.

import { getSiteContent } from "@/lib/content"

export type DetailSeo = { slug: string; title: string; description: string; metaTitle?: string; image?: string }

export const PROJECT_SEO: DetailSeo[] = [
  { slug: "usna-farragut-field-seawall-qaqc", title: "US Naval Academy Seawall Repairs, Farragut Field & Santee Basin", description: "Repairs to the seawall at Farragut Field and the bulkhead along the east side of the Santee River Basin at the US Naval Academy in Annapolis. Coastal provided an underwater QC dive team for inspections and a full-time structural QC specialist on site.", image: "/assets/projects/usna-farragut-field-seawall-qaqc.webp" },
  { slug: "east-penn-railroad-bridge-repair", title: "East Penn Railroad Bridge Repair", description: "Bridge repair, marine construction, and underwater construction on an East Penn Railroad bridge in Pennsylvania. PE diver services supported the work below the waterline.", image: "/assets/projects/east-penn-railroad-bridge-repair.webp" },
  { slug: "njdot-type-2-bridge-culvert-inspections", title: "Type 2 Underwater Bridge & Culvert Inspections", description: "NHI and FHWA-compliant underwater bridge and culvert inspections performed throughout New Jersey. Teams included a PE diver, a team leader, and ADCI-certified commercial divers.", image: "/assets/projects/njdot-type-2-bridge-culvert-inspections.webp" },
  { slug: "occoquan-reservoir-diving-services", title: "Occoquan Reservoir Diving Services", description: "Divers removed blind flanges to help bring one intake tower back online and take another offline, and cleared natural and man-made debris from the reservoir. The team also documented actuator gear linkages for corrosion and wear, and reconnected the boat barrier anchor.", image: "/assets/projects/occoquan-reservoir-diving-services.webp" },
  { slug: "manasquan-pump-station-sediment-removal", title: "Manasquan Pump Station Sediment Removal", description: "Sediment removal at the Manasquan pump station in New Jersey, performed with commercial diving support.", image: "/assets/projects/manasquan-pump-station-sediment-removal.webp" },
  { slug: "pidc-lift-bridge-underwater-inspection", title: "PIDC Lift Bridge Underwater Inspection", description: "FHWA and NHI-compliant underwater inspection of a lift bridge in Philadelphia, covering all components from the high water line down. The work included Level II and III inspection of the timber piles, documented defects, and repair cost estimates.", image: "/assets/projects/pidc-lift-bridge-underwater-inspection.webp" },
  { slug: "dam-sluice-gate-repair", title: "Dam Sluice Gate Repair", description: "PE divers helped resident engineers troubleshoot a misaligned sluice gate and found a bolt that had been dropped in the gate track during original construction, along with a bent stem. The dive team completed the repairs in less time than expected and well under budget.", image: "/assets/projects/dam-sluice-gate-repair.webp" },
  { slug: "post-brook-dam-masonry-restoration", title: "Post Brook Dam Masonry Restoration", description: "Underwater inspection, demolition of old outlet works items, and full masonry restoration of a rubble stone dam. Failed areas were repointed, grouted, and rebuilt with matching stone, and new stainless steel anchors were installed.", image: "/assets/projects/post-brook-dam-masonry-restoration.webp" },
  { slug: "nycdot-bridge-sonar-scanning", title: "NYCDOT Bridge Sonar & Scanning", description: "Single beam scanning, sonar, bathymetric, and hydrographic services at the Roosevelt Island, Hunters Point, and Borden Avenue bridges. The scans supported bridge and underwater inspection.", image: "/assets/projects/nycdot-bridge-sonar-scanning.webp" },
  { slug: "hidden-valley-lake-cofferdam-repair", title: "Hidden Valley Lake Cofferdam Repair", description: "Cofferdam repair at Hidden Valley Lake Dam for the Hidden Valley Lake Association. The project combined dam inspection with above and underwater marine construction.", image: "/assets/projects/hidden-valley-lake-cofferdam-repair.webp" },
  { slug: "usace-st-stephen-powerhouse", title: "St. Stephen Powerhouse", description: "Dam inspection and repair support at the St. Stephen Powerhouse for the U.S. Army Corps of Engineers. Services included PE and commercial diving, marine and construction inspection, QA/QC, and video inspection.", image: "/assets/projects/usace-st-stephen-powerhouse.webp" },
  { slug: "potomac-river-intake-cleaning", title: "Potomac River Intake Cleaning", description: "Commercial diving services to clean Fairfax Water's intake on the Potomac River. The work was carried out by a commercial dive crew on the water.", image: "/assets/projects/potomac-river-intake-cleaning.webp" },
  { slug: "beaver-kill-bridge-repair", title: "Beaver Kill Bridge Inspection & Repair", description: "Bridge inspection and repair at the Beaver Kill. The scope combined marine construction with PE diver services.", image: "/assets/projects/beaver-kill-bridge-repair.webp" },
  { slug: "lake-upchurch-dam-scour-inspection", title: "Lake Upchurch Dam Scour Inspection", description: "Scour analysis and underwater inspection of the Lake Upchurch Dam in Fayetteville. Coastal delivered a detailed report of the findings.", image: "/assets/projects/lake-upchurch-dam-scour-inspection.webp" },
  { slug: "usace-low-flow-port-bulkhead-replacement", title: "Low-Flow Port Bulkhead Replacement & Debris Removal", description: "Above and underwater bulkhead replacement at a U.S. Army Corps of Engineers dam. Divers also removed debris from around the low-flow port.", image: "/assets/projects/usace-low-flow-port-bulkhead-replacement.webp" },
  { slug: "lake-mohawk-bridge-repair", title: "Lake Mohawk Bridge Repair", description: "Bridge inspection and repair at Lake Mohawk in Sparta. The work included topside and underwater welding with QA/QC inspection.", image: "/assets/projects/lake-mohawk-bridge-repair.webp" },
  { slug: "pa-dcnr-eastern-dams-outlet-inspection", title: "Eastern Dams Outlet Pipe Inspection", description: "Outlet pipe inspections at dams in eastern Pennsylvania for the Department of Conservation and Natural Resources. The work combined commercial diving with confined space services.", image: "/assets/projects/pa-dcnr-eastern-dams-outlet-inspection.webp" },
  { slug: "new-london-pier-32", title: "Pier 32, Naval Submarine Base New London", description: "Support for the demolition and replacement of Pier 32 at US Naval Submarine Base New London. Coastal provided acoustic monitoring, environmental protection, and survey boat operations.", image: "/assets/projects/new-london-pier-32.webp" },
  { slug: "nj-transit-underwater-bridge-inspections", title: "NJ Transit Underwater Bridge Inspections", description: "Level 2 underwater bridge inspections for New Jersey Transit. Bridge inspection was combined with PE diver services.", image: "/assets/projects/nj-transit-underwater-bridge-inspections.webp" },
  { slug: "knight-dam-gatehouse-repairs", title: "Knight Dam Gatehouse Repairs", description: "Underwater inspection and gatehouse repairs at Knight Dam in Montgomery County. Coastal provided dam inspection, marine construction, and QA/QC.", image: "/assets/projects/knight-dam-gatehouse-repairs.webp" },
  { slug: "clyde-potts-reservoir-dam", title: "Clyde Potts Reservoir Dam", description: "Diving services at the Clyde Potts Reservoir Dam in Mendham, performed with French & Parrello Associates. Coastal's divers work to OSHA 29 CFR 1910 Subpart T with staff trained to ASDSO and ADCI standards.", image: "/assets/projects/clyde-potts-reservoir-dam.webp" },
  { slug: "mdta-underwater-inspection-hydrographic-survey", title: "Underwater Inspection & Hydrographic Survey", description: "Underwater inspection and hydrographic survey for the Maryland Transportation Authority. The work paired bridge inspection with survey of the surrounding water depths.", image: "/assets/projects/mdta-underwater-inspection-hydrographic-survey.webp" },
  { slug: "memorial-lake-dam-inspection-repairs", title: "Memorial Lake Dam Inspection & Repairs", description: "Underwater inspection and repairs at Memorial Lake Dam for the Pennsylvania Department of Conservation and Natural Resources. The scope included confined space services.", image: "/assets/projects/memorial-lake-dam-inspection-repairs.webp" },
  { slug: "rcsd1-outfall-inspection", title: "RCSD1 Outfall Pipe Inspection & Leak Testing", description: "Underwater and ROV inspection of an outfall pipe. Leak testing was performed with food-grade biodegradable dye.", image: "/assets/projects/rcsd1-outfall-inspection.webp" },
  { slug: "greenwood-lake-bulkhead-repair", title: "Greenwood Lake Bulkhead Repair", description: "Concrete bulkhead repairs in Greenwood Lake. Coastal completed the work both above and below the waterline.", image: "/assets/projects/greenwood-lake-bulkhead-repair.webp" },
  { slug: "lionshead-lake-dam-inlet-locating", title: "Lionshead Lake Dam Inlet Locating & ROV Inspection", description: "Inlet locating, underwater inspection, and ROV inspection at Lionshead Lake Dam. Dye testing was used to trace flow through the structure.", image: "/assets/projects/lionshead-lake-dam-inlet-locating.webp" },
  { slug: "jones-ferry-clearwell-leak-repair", title: "Jones Ferry Clearwell Leak Repair", description: "Clearwell leak repair at the Jones Ferry Water Treatment Plant in North Carolina. The repair was performed by Coastal's commercial dive team.", image: "/assets/projects/jones-ferry-clearwell-leak-repair.webp" },
  { slug: "vehicle-salvage", title: "Vehicle Salvage", description: "Diver and lift services to remove a sunken vehicle for the Tri-Borough Sportsmens Club. Coastal provided both the dive team and the lift.", image: "/assets/projects/vehicle-salvage.webp" },
]

export const NEWS_SEO: DetailSeo[] = [
  { slug: "navfac-macc-award-2025", title: "Coastal Engineering Group Awarded NAVFAC Mid-Atlantic MACC Task Order", description: "Coastal Engineering Group has been awarded a NAVFAC Mid-Atlantic Multiple Award Construction Contract task order for waterfront rehabilitation at a Mid-Atlantic naval installation. Work begins Q3 2025." },
  { slug: "jacksonville-office-expansion", title: "CEG Opens Jacksonville Operations Hub to Support Southeast Growth", description: "Coastal Engineering Group has established a permanent operations base in Jacksonville, Florida, positioning the company to better serve NAVFAC Southeast, port authorities, and commercial clients across the Gulf Coast and Southeast Atlantic." },
  { slug: "pe-led-diving-roi", title: "Why PE-Led Diving Changes the ROI on Underwater Infrastructure Inspection", description: "When a Professional Engineer leads the dive rather than reviewing footage afterward, inspection cycles get shorter, repair decisions get faster, and mobilization costs drop. Here's how the math works." },
  { slug: "greenwood-lake-dam-complete", title: "Greenwood Lake Dam Rehabilitation Design Delivered, Construction Procurement Underway", description: "CEG has completed the spillway redesign and embankment stabilization design package for the Greenwood Lake Dam, with NYSDEC permits in hand and the Greenwood Lake Commission moving toward construction procurement." },
  { slug: "atlantic-shores-mobilization", title: "CEG Marine Services Supports Atlantic Shores Offshore Wind Cable Lay Operations", description: "CEG's marine services division is providing tug and deck barge support for Atlantic Shores Offshore Wind cable lay vessel operations off the New Jersey coast, supporting one of the region's largest offshore wind development projects." },
  { slug: "csx-bridge-inspection-complete", title: "Railroad Bridge Inspection for CSX Delivered with Zero Rail Service Disruption", description: "CEG completed a full structural underwater inspection of a CSX overwater railroad bridge in New York, delivering a PE-stamped condition report in 10 business days with no interruption to daily freight operations." },
]

export async function projectSeo(): Promise<DetailSeo[]> {
  const c = await getSiteContent()
  return c
    ? c.projects.map((p) => ({ slug: p.slug, title: p.title, description: p.seoDescription || p.blurb, metaTitle: p.seoTitle || undefined, image: p.image || undefined }))
    : PROJECT_SEO
}

export async function newsSeo(): Promise<DetailSeo[]> {
  const c = await getSiteContent()
  return c
    ? c.news.map((a) => ({ slug: a.slug, title: a.title, description: a.seoDescription || a.excerpt, metaTitle: a.seoTitle || undefined, image: a.image || undefined }))
    : NEWS_SEO
}

export async function findProject(slug: string): Promise<DetailSeo | undefined> {
  return (await projectSeo()).find((p) => p.slug === slug)
}

export async function findArticle(slug: string): Promise<DetailSeo | undefined> {
  return (await newsSeo()).find((n) => n.slug === slug)
}
