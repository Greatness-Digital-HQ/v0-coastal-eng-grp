// Shared content data for all three concepts
// Sourced from meeting notes + coastalengineeringllc.com

// Content managed in the website dashboard (/admin): the server renders the
// published projects, articles, open roles, leaders and contact details into
// every page as JSON (app/(site)/layout.tsx, lib/content.ts). The copies in
// these files are the built-in fallback, used only when that JSON is missing
// (no database, or it could not be reached). Edit content in the dashboard.
const CEG_DB = (function () {
  try {
    const el = document.getElementById("ceg-content");
    return el ? JSON.parse(el.textContent) : null;
  } catch (e) {
    return null;
  }
})();
window.CEG_DB = CEG_DB;

// Card copy and order per the client edit package (homepage capabilities
// section). Marine construction and engineering lead; commercial diving is a
// prominent differentiating capability, not the whole identity. Badges renumber
// to match display order. Each card links to its dedicated capability page.
const CAPABILITIES = [
  {
    key: "construction",
    badge: "CAP-01",
    title: "Marine Construction",
    body: "Waterfront construction, structural rehabilitation, pile repair, concrete and steel repairs, outfalls, intakes, scour protection, salvage, and emergency marine work.",
    link: "Explore Marine Construction →",
    icon: "construction",
  },
  {
    key: "engineering",
    badge: "CAP-02",
    title: "Marine Engineering",
    body: "Waterfront engineering, condition evaluation, repair design, temporary works, construction engineering, and quality oversight.",
    link: "Explore Marine Engineering →",
    icon: "engineering",
  },
  {
    key: "dredging",
    badge: "CAP-03",
    title: "Dredging",
    body: "Mechanical and hydraulic dredging, sediment management, dewatering, material handling, disposal coordination, bathymetric support, and waterway maintenance.",
    link: "Explore Dredging →",
    icon: "dredging",
  },
  {
    key: "inspections",
    badge: "CAP-04",
    title: "Underwater Inspections",
    body: "Surface-supplied commercial diving underwater inspections towards assessment, construction methods, and structural repairs.",
    link: "Explore Underwater Inspections →",
    icon: "engineering",
  },
  {
    key: "diving",
    badge: "CAP-05",
    title: "Commercial Diving",
    body: "Surface-supplied diving for all aspects of underwater operations.",
    link: "Explore Commercial Diving →",
    icon: "diving",
  },
];

// The five services agreed on the Dec 23, 2026 call, in display order. The key
// is the filter value on the Projects page and what projects store in
// `services`; lib/taxonomy.ts mirrors this list. The page address is
// serviceHref(key): /services/<key>, except Marine Construction, which lives at
// /services/marine-construction (Zeth, Dec 28; the old address redirects).
const SERVICE_PATHS = { construction: "marine-construction" };
function serviceHref(key) {
  return `/services/${SERVICE_PATHS[key] || key}`;
}
window.serviceHref = serviceHref;
const DIVISIONS = [
  {
    key: "construction",
    name: "Marine Construction",
    short: "Marine Construction",
    blurb: "Construction, rehabilitation, and repair of bridges, dams, piers, bulkheads, seawalls, and other waterfront infrastructure. We combine engineering insight with field expertise to execute challenging work above and below the waterline.",
    menuBlurb: "Waterfront construction and repair, above and below the waterline.",
    services: ["Pile Driving", "Bulkheads & Seawalls", "Bridge Substructures", "Pier & Wharf Construction"],
  },
  {
    key: "engineering",
    name: "Marine Engineering",
    short: "Marine Engineering",
    blurb: "Structural evaluations, waterfront engineering, and repair design for marine and waterfront infrastructure. We turn field findings into practical recommendations that help owners prioritize repairs and plan construction.",
    menuBlurb: "Waterfront engineering, condition evaluation, and repair design.",
    services: ["Waterfront Engineering", "Condition Evaluation", "Repair Design", "Construction Engineering"],
  },
  {
    key: "dredging",
    name: "Dredging",
    short: "Dredging",
    blurb: "Mechanical and hydraulic dredging to restore water depths, remove accumulated sediment, and maintain waterways, marinas, and reservoirs. Our capabilities include sediment handling, dewatering, and disposal coordination.",
    menuBlurb: "Mechanical and hydraulic dredging and sediment management.",
    services: ["Maintenance Dredging", "Capital Dredging", "Environmental Dredging", "Sediment Management"],
  },
  // Copy for the next two is Kevin's own, from review notes #180 and #185.
  {
    key: "inspections",
    name: "Underwater Inspections",
    short: "Underwater Inspections",
    blurb: "Surface-supplied commercial diving underwater inspections towards assessment, construction methods, and structural repairs. Our group provides qualified personnel, strategic planning and logistics, disciplined execution, and exemplary reporting.",
    menuBlurb: "Diver, ROV, and sonar inspection of submerged structures.",
    services: ["Bridge & Culvert Inspection", "Dam Inspection", "ROV Inspection", "Scanning & Sonar"],
  },
  {
    key: "diving",
    name: "Commercial Diving",
    short: "Commercial Diving",
    blurb: "Surface-supplied diving for all aspects of underwater operations.",
    menuBlurb: "Surface-supplied diving for all aspects of underwater operations.",
    services: ["Underwater Repair", "Welding & Burning", "Confined Space Diving", "Water Tank Services"],
  },
];

// Six markets per Kevin's round 1 review (#154-159). `detail` is the market's
// subtitle; the full description lives in markets-overview-app.jsx. `name` is
// the value PROJECTS[].market uses; `color` is its badge color.
const MARKETS = [
  { key: "federal", color: "#1c6fbf", name: "Federal & Defense", detail: "USACE, NAVFAC, U.S. Coast Guard & federal prime contractors" },
  { key: "transportation", color: "#0f7b6c", name: "Bridges & Transportation", detail: "State DOTs, transportation authorities & rail operators" },
  { key: "ports", color: "#7c3aed", name: "Ports, Harbors & Waterfronts", detail: "Port authorities, terminal operators, municipalities & marina owners" },
  { key: "water", color: "#0e7490", name: "Water & Wastewater", detail: "Municipal utilities, water authorities & treatment plant operators" },
  { key: "dams", color: "#374151", name: "Dams & Water Resources", detail: "Dam owners, reservoir operators & water management agencies" },
  { key: "energy-industrial", color: "#b45309", name: "Energy & Industrial", detail: "Power utilities, energy producers & industrial facility owners" },
];

// `market` is one of MARKETS[].name (the tag on the card) and `services` lists
// DIVISIONS[].key, headline service first (the filter on the Projects page).
// Rebuilt Dec 2026 from Coastal's previous website: the photo, title, client,
// and a short description, using only facts published there. That site gives no
// years, so `year` is blank and the pages leave blank details out.
const BUILTIN_PROJECTS = [
  {
    slug: "usna-farragut-field-seawall-qaqc",
    title: "US Naval Academy Seawall Repairs, Farragut Field & Santee Basin",
    client: "NAVFAC / Cianbro",
    market: "Federal & Defense",
    services: ["inspections", "engineering"],
    state: "MD",
    year: "",
    tag: "Inspections",
    blurb: "Repairs to the seawall at Farragut Field and the bulkhead along the east side of the Santee River Basin at the US Naval Academy in Annapolis. Coastal provided an underwater QC dive team for inspections and a full-time structural QC specialist on site.",
    image: "/assets/projects/usna-farragut-field-seawall-qaqc.webp",
    imageAlt: "Cranes and piling work along the Farragut Field seawall in Annapolis",
  },
  {
    slug: "east-penn-railroad-bridge-repair",
    title: "East Penn Railroad Bridge Repair",
    client: "East Penn Railroad",
    market: "Bridges & Transportation",
    services: ["construction", "diving"],
    state: "PA",
    year: "",
    tag: "Construction",
    blurb: "Bridge repair, marine construction, and underwater construction on an East Penn Railroad bridge in Pennsylvania. PE diver services supported the work below the waterline.",
    image: "/assets/projects/east-penn-railroad-bridge-repair.webp",
    imageAlt: "Divers in the water beneath a stone arch railroad bridge",
  },
  {
    slug: "njdot-type-2-bridge-culvert-inspections",
    title: "Type 2 Underwater Bridge & Culvert Inspections",
    client: "New Jersey Department of Transportation",
    market: "Bridges & Transportation",
    services: ["inspections", "diving"],
    state: "NJ",
    year: "",
    tag: "Inspections",
    blurb: "NHI and FHWA-compliant underwater bridge and culvert inspections performed throughout New Jersey. Teams included a PE diver, a team leader, and ADCI-certified commercial divers.",
    image: "/assets/projects/njdot-type-2-bridge-culvert-inspections.webp",
    imageAlt: "Diver and tender preparing to inspect a bridge pier",
  },
  {
    slug: "occoquan-reservoir-diving-services",
    title: "Occoquan Reservoir Diving Services",
    client: "Fairfax Water",
    market: "Water & Wastewater",
    services: ["diving", "inspections"],
    state: "VA",
    year: "",
    tag: "Diving",
    blurb: "Divers removed blind flanges to help bring one intake tower back online and take another offline, and cleared natural and man-made debris from the reservoir. The team also documented actuator gear linkages for corrosion and wear, and reconnected the boat barrier anchor.",
    image: "/assets/projects/occoquan-reservoir-diving-services.webp",
    imageAlt: "Work barge loaded with chain on the Occoquan Reservoir",
  },
  {
    slug: "manasquan-pump-station-sediment-removal",
    title: "Manasquan Pump Station Sediment Removal",
    client: "",
    market: "Water & Wastewater",
    services: ["dredging", "diving"],
    state: "NJ",
    year: "",
    tag: "Dredging",
    blurb: "Sediment removal at the Manasquan pump station in New Jersey, performed with commercial diving support.",
    image: "/assets/projects/manasquan-pump-station-sediment-removal.webp",
    imageAlt: "Intake side of the Manasquan pump station on the river",
  },
  {
    slug: "pidc-lift-bridge-underwater-inspection",
    title: "PIDC Lift Bridge Underwater Inspection",
    client: "Philadelphia Industrial Development Corporation",
    market: "Bridges & Transportation",
    services: ["inspections", "engineering"],
    state: "PA",
    year: "",
    tag: "Inspections",
    blurb: "FHWA and NHI-compliant underwater inspection of a lift bridge in Philadelphia, covering all components from the high water line down. The work included Level II and III inspection of the timber piles, documented defects, and repair cost estimates.",
    image: "/assets/projects/pidc-lift-bridge-underwater-inspection.webp",
    imageAlt: "Lift bridge spanning the water in Philadelphia",
  },
  {
    slug: "dam-sluice-gate-repair",
    title: "Dam Sluice Gate Repair",
    client: "",
    market: "Water & Wastewater",
    services: ["diving", "engineering"],
    state: "",
    year: "",
    tag: "Diving",
    blurb: "PE divers helped resident engineers troubleshoot a misaligned sluice gate and found a bolt that had been dropped in the gate track during original construction, along with a bent stem. The dive team completed the repairs in less time than expected and well under budget.",
    image: "/assets/projects/dam-sluice-gate-repair.webp",
    imageAlt: "Crew member at a dam intake structure beside the dive boat",
  },
  {
    slug: "post-brook-dam-masonry-restoration",
    title: "Post Brook Dam Masonry Restoration",
    client: "North Jersey District Water Supply Commission",
    market: "Dams & Water Resources",
    services: ["construction", "diving"],
    state: "NJ",
    year: "",
    tag: "Construction",
    blurb: "Underwater inspection, demolition of old outlet works items, and full masonry restoration of a rubble stone dam. Failed areas were repointed, grouted, and rebuilt with matching stone, and new stainless steel anchors were installed.",
    image: "/assets/projects/post-brook-dam-masonry-restoration.webp",
    imageAlt: "Restored stone masonry along the crest of Post Brook Dam",
  },
  {
    slug: "nycdot-bridge-sonar-scanning",
    title: "NYCDOT Bridge Sonar & Scanning",
    client: "New York City Department of Transportation",
    market: "Bridges & Transportation",
    services: ["inspections"],
    state: "NY",
    year: "",
    tag: "Inspections",
    blurb: "Single beam scanning, sonar, bathymetric, and hydrographic services at the Roosevelt Island, Hunters Point, and Borden Avenue bridges. The scans supported bridge and underwater inspection.",
    image: "/assets/projects/nycdot-bridge-sonar-scanning.webp",
    imageAlt: "Bridge pier shown above a sonar scan of the river bottom",
  },
  {
    slug: "hidden-valley-lake-cofferdam-repair",
    title: "Hidden Valley Lake Cofferdam Repair",
    client: "Hidden Valley Lake Association",
    market: "Dams & Water Resources",
    services: ["construction"],
    state: "",
    year: "",
    tag: "Construction",
    blurb: "Cofferdam repair at Hidden Valley Lake Dam for the Hidden Valley Lake Association. The project combined dam inspection with above and underwater marine construction.",
    image: "/assets/projects/hidden-valley-lake-cofferdam-repair.webp",
    imageAlt: "Excavator working on the cofferdam at Hidden Valley Lake",
  },
  {
    slug: "usace-st-stephen-powerhouse",
    title: "St. Stephen Powerhouse",
    client: "U.S. Army Corps of Engineers",
    market: "Federal & Defense",
    services: ["inspections", "diving"],
    state: "SC",
    year: "",
    tag: "Inspections",
    blurb: "Dam inspection and repair support at the St. Stephen Powerhouse for the U.S. Army Corps of Engineers. Services included PE and commercial diving, marine and construction inspection, QA/QC, and video inspection.",
    image: "/assets/projects/usace-st-stephen-powerhouse.webp",
    imageAlt: "St. Stephen Powerhouse seen from the dive boat",
  },
  {
    slug: "potomac-river-intake-cleaning",
    title: "Potomac River Intake Cleaning",
    client: "Fairfax Water",
    market: "Water & Wastewater",
    services: ["diving"],
    state: "VA",
    year: "",
    tag: "Diving",
    blurb: "Commercial diving services to clean Fairfax Water's intake on the Potomac River. The work was carried out by a commercial dive crew on the water.",
    image: "/assets/projects/potomac-river-intake-cleaning.webp",
    imageAlt: "Dive crew on a barge at the Potomac River intake",
  },
  {
    slug: "beaver-kill-bridge-repair",
    title: "Beaver Kill Bridge Inspection & Repair",
    client: "",
    market: "Bridges & Transportation",
    services: ["construction", "inspections"],
    state: "",
    year: "",
    tag: "Construction",
    blurb: "Bridge inspection and repair at the Beaver Kill. The scope combined marine construction with PE diver services.",
    image: "/assets/projects/beaver-kill-bridge-repair.webp",
    imageAlt: "Truss bridge pier surrounded by a turbidity barrier",
  },
  {
    slug: "lake-upchurch-dam-scour-inspection",
    title: "Lake Upchurch Dam Scour Inspection",
    client: "Lake Upchurch Dam Preserve & Association",
    market: "Dams & Water Resources",
    services: ["inspections", "engineering"],
    state: "NC",
    year: "",
    tag: "Inspections",
    blurb: "Scour analysis and underwater inspection of the Lake Upchurch Dam in Fayetteville. Coastal delivered a detailed report of the findings.",
    image: "/assets/projects/lake-upchurch-dam-scour-inspection.webp",
    imageAlt: "Lake Upchurch Dam and spillway",
  },
  {
    slug: "usace-low-flow-port-bulkhead-replacement",
    title: "Low-Flow Port Bulkhead Replacement & Debris Removal",
    client: "U.S. Army Corps of Engineers",
    market: "Federal & Defense",
    services: ["construction", "diving"],
    state: "",
    year: "",
    tag: "Construction",
    blurb: "Above and underwater bulkhead replacement at a U.S. Army Corps of Engineers dam. Divers also removed debris from around the low-flow port.",
    image: "/assets/projects/usace-low-flow-port-bulkhead-replacement.webp",
    imageAlt: "Reservoir and rock-faced dam embankment",
  },
  {
    slug: "lake-mohawk-bridge-repair",
    title: "Lake Mohawk Bridge Repair",
    client: "",
    market: "Bridges & Transportation",
    services: ["construction", "diving"],
    state: "NJ",
    year: "",
    tag: "Construction",
    blurb: "Bridge inspection and repair at Lake Mohawk in Sparta. The work included topside and underwater welding with QA/QC inspection.",
    image: "/assets/projects/lake-mohawk-bridge-repair.webp",
    imageAlt: "Steel pile bents beneath the Lake Mohawk bridge",
  },
  {
    slug: "pa-dcnr-eastern-dams-outlet-inspection",
    title: "Eastern Dams Outlet Pipe Inspection",
    client: "Pennsylvania DCNR",
    market: "Dams & Water Resources",
    services: ["inspections", "diving"],
    state: "PA",
    year: "",
    tag: "Inspections",
    blurb: "Outlet pipe inspections at dams in eastern Pennsylvania for the Department of Conservation and Natural Resources. The work combined commercial diving with confined space services.",
    image: "/assets/projects/pa-dcnr-eastern-dams-outlet-inspection.webp",
    imageAlt: "Confined space entry with a tripod at a Pennsylvania dam",
  },
  {
    slug: "new-london-pier-32",
    title: "Pier 32, Naval Submarine Base New London",
    client: "U.S. Navy",
    market: "Federal & Defense",
    services: ["construction", "inspections"],
    state: "CT",
    year: "",
    tag: "Construction",
    blurb: "Support for the demolition and replacement of Pier 32 at US Naval Submarine Base New London. Coastal provided acoustic monitoring, environmental protection, and survey boat operations.",
    image: "/assets/projects/new-london-pier-32.webp",
    imageAlt: "Coastal work boat at the pier in New London",
  },
  {
    slug: "nj-transit-underwater-bridge-inspections",
    title: "NJ Transit Underwater Bridge Inspections",
    client: "New Jersey Transit",
    market: "Bridges & Transportation",
    services: ["inspections"],
    state: "NJ",
    year: "",
    tag: "Inspections",
    blurb: "Level 2 underwater bridge inspections for New Jersey Transit. Bridge inspection was combined with PE diver services.",
    image: "/assets/projects/nj-transit-underwater-bridge-inspections.webp",
    imageAlt: "Two Coastal inspectors on an NJ Transit bridge",
  },
  {
    slug: "knight-dam-gatehouse-repairs",
    title: "Knight Dam Gatehouse Repairs",
    client: "Montgomery County, PA",
    market: "Dams & Water Resources",
    services: ["construction", "inspections"],
    state: "PA",
    year: "",
    tag: "Construction",
    blurb: "Underwater inspection and gatehouse repairs at Knight Dam in Montgomery County. Coastal provided dam inspection, marine construction, and QA/QC.",
    image: "/assets/projects/knight-dam-gatehouse-repairs.webp",
    imageAlt: "Crew member working on a gate stem at Knight Dam",
  },
  {
    slug: "clyde-potts-reservoir-dam",
    title: "Clyde Potts Reservoir Dam",
    client: "Southeast Morris County Municipal Utilities Authority",
    market: "Dams & Water Resources",
    services: ["inspections", "diving"],
    state: "NJ",
    year: "",
    tag: "Inspections",
    blurb: "Diving services at the Clyde Potts Reservoir Dam in Mendham, performed with French & Parrello Associates. Coastal's divers work to OSHA 29 CFR 1910 Subpart T with staff trained to ASDSO and ADCI standards.",
    image: "/assets/projects/clyde-potts-reservoir-dam.webp",
    imageAlt: "Intake tower and footbridge at Clyde Potts Reservoir",
  },
  {
    slug: "mdta-underwater-inspection-hydrographic-survey",
    title: "Underwater Inspection & Hydrographic Survey",
    client: "Maryland Transportation Authority",
    market: "Bridges & Transportation",
    services: ["inspections"],
    state: "MD",
    year: "",
    tag: "Inspections",
    blurb: "Underwater inspection and hydrographic survey for the Maryland Transportation Authority. The work paired bridge inspection with survey of the surrounding water depths.",
    image: "/assets/projects/mdta-underwater-inspection-hydrographic-survey.webp",
    imageAlt: "Survey boat alongside a pier in Maryland",
  },
  {
    slug: "memorial-lake-dam-inspection-repairs",
    title: "Memorial Lake Dam Inspection & Repairs",
    client: "Pennsylvania DCNR",
    market: "Dams & Water Resources",
    services: ["inspections", "construction"],
    state: "PA",
    year: "",
    tag: "Inspections",
    blurb: "Underwater inspection and repairs at Memorial Lake Dam for the Pennsylvania Department of Conservation and Natural Resources. The scope included confined space services.",
    image: "/assets/projects/memorial-lake-dam-inspection-repairs.webp",
    imageAlt: "Water flowing over the Memorial Lake Dam spillway",
  },
  {
    slug: "rcsd1-outfall-inspection",
    title: "RCSD1 Outfall Pipe Inspection & Leak Testing",
    client: "",
    market: "Water & Wastewater",
    services: ["inspections"],
    state: "",
    year: "",
    tag: "Inspections",
    blurb: "Underwater and ROV inspection of an outfall pipe. Leak testing was performed with food-grade biodegradable dye.",
    image: "/assets/projects/rcsd1-outfall-inspection.webp",
    imageAlt: "Diver tender on the boat at sunset during the outfall inspection",
  },
  {
    slug: "greenwood-lake-bulkhead-repair",
    title: "Greenwood Lake Bulkhead Repair",
    client: "",
    market: "Ports, Harbors & Waterfronts",
    services: ["construction"],
    state: "NY",
    year: "",
    tag: "Construction",
    blurb: "Concrete bulkhead repairs in Greenwood Lake. Coastal completed the work both above and below the waterline.",
    image: "/assets/projects/greenwood-lake-bulkhead-repair.webp",
    imageAlt: "Cracked concrete bulkhead cap before repair",
  },
  {
    slug: "lionshead-lake-dam-inlet-locating",
    title: "Lionshead Lake Dam Inlet Locating & ROV Inspection",
    client: "Township of Wayne",
    market: "Dams & Water Resources",
    services: ["inspections", "diving"],
    state: "NJ",
    year: "",
    tag: "Inspections",
    blurb: "Inlet locating, underwater inspection, and ROV inspection at Lionshead Lake Dam. Dye testing was used to trace flow through the structure.",
    image: "/assets/projects/lionshead-lake-dam-inlet-locating.webp",
    imageAlt: "Diver inspecting the upstream face of Lionshead Lake Dam",
  },
  {
    slug: "jones-ferry-clearwell-leak-repair",
    title: "Jones Ferry Clearwell Leak Repair",
    client: "",
    market: "Water & Wastewater",
    services: ["diving"],
    state: "NC",
    year: "",
    tag: "Diving",
    blurb: "Clearwell leak repair at the Jones Ferry Water Treatment Plant in North Carolina. The repair was performed by Coastal's commercial dive team.",
    image: "/assets/projects/jones-ferry-clearwell-leak-repair.webp",
    imageAlt: "Underwater camera view of the clearwell leak repair",
  },
  {
    slug: "vehicle-salvage",
    title: "Vehicle Salvage",
    client: "Tri-Borough Sportsmens Club",
    market: "Ports, Harbors & Waterfronts",
    services: ["construction", "diving"],
    state: "PA",
    year: "",
    tag: "Construction",
    blurb: "Diver and lift services to remove a sunken vehicle for the Tri-Borough Sportsmens Club. Coastal provided both the dive team and the lift.",
    image: "/assets/projects/vehicle-salvage.webp",
    imageAlt: "Overturned vehicle being lifted from the water",
  },
];

const PROJECTS = CEG_DB ? CEG_DB.projects : BUILTIN_PROJECTS;

// Derived: states where we've actually performed work — drives projects filter.
const STATES_WORKED = Array.from(new Set(PROJECTS.map(p => p.state).filter(Boolean))).sort();

// TODO(client): confirm the exact certification terminology and current status
// of every badge below before launch (edit package, Section 01 — "Confirm the
// exact certification terminology before publication"). "DBE" and "ISO 9001"
// in particular are specific third-party certifications that Coastal has not
// yet verified; remove any Coastal does not actively hold.
const CERTS = [
  { abbr: "VOSB", full: "Veteran-Owned Small Business" },
  { abbr: "ADCI", full: "Association of Diving Contractors Intl." },
  { abbr: "SAM", full: "System for Award Management" },
  { abbr: "DBE", full: "Disadvantaged Business Enterprise" },
  { abbr: "ISO 9001", full: "Quality Management Certified" },
  { abbr: "OSHA 30", full: "Construction Safety Trained" },
];

// TODO(client): CLIENTS below names federal agencies as Coastal customers.
// Verify each relationship — and confirm logo/name usage is permitted — before
// launch. The edit package forbids using owner logos without permission.
const CLIENTS = [
  "NAVFAC", "U.S. Army Corps of Engineers", "U.S. Coast Guard",
  "Port Authority NY/NJ", "Maryland Port Admin.", "NJDOT",
  "DRJTBC", "Atlantic Shores OW", "Equinor",
];

// Qualitative proof points, not counters. The previous values ("20+ Years",
// "500+ Projects", "100% Safety Record") were never verified by Coastal, and
// the edit package forbids publishing unverified performance claims or
// animated counters that nobody owns and maintains.
const STATS = [
  { value: "Veteran-Owned", label: "Small Business" },
  { value: "ADCI-Certified", label: "Commercial Diving Contractor" },
  { value: "Multi-State PE", label: "Professional Engineering Licensure" },
  { value: "Eastern U.S.", label: "Operations" },
];

// States where Coastal Engineering's Professional Engineers are licensed.
// Drives the "Where We Work" section and the count shown on service pages
// (so the number always matches the list). Ordered north-to-south along the
// seaboard, inland last.
const LICENSED_STATES = [
  { abbr: "ME", name: "Maine" },
  { abbr: "NY", name: "New York" },
  { abbr: "CT", name: "Connecticut" },
  { abbr: "NJ", name: "New Jersey" },
  { abbr: "PA", name: "Pennsylvania" },
  { abbr: "DE", name: "Delaware" },
  { abbr: "MD", name: "Maryland" },
  { abbr: "VA", name: "Virginia" },
  { abbr: "NC", name: "North Carolina" },
  { abbr: "SC", name: "South Carolina" },
  { abbr: "GA", name: "Georgia" },
  { abbr: "FL", name: "Florida" },
  { abbr: "OH", name: "Ohio" },
];

// Primary navigation. Per the client edit package, the top level is:
// About | Capabilities | Markets | Projects | Safety & Quality | Careers | Contact
// Second pass per Kevin's follow-up review: the first pass flattened
// everything, and that went further than he wanted for Capabilities.
// - About: stays a flat link — no dropdown.
// - Capabilities: keeps its dropdown (he wants the five divisions one click
//   away), but the panel itself is now a plain list — no featured column, no
//   "Discuss a Project" call-out card. See SimplePanel in components.jsx.
// - Markets: no dropdown at all. Instead of five separate market links, it's
//   one consolidated /markets overview page (see markets-overview-app.jsx);
//   Federal keeps its own deep-dive page, linked from within that overview.
// - Safety & Quality stays off the top level — linked from About, the
//   footer, and (per the third round) the utility bar's Emergency Marine
//   Response link.
// - Careers dropped from this primary nav in the third round — it already
//   has its own link in the utility bar up top, so this was a duplicate.
const NAV = {
  about:        { label: "About",       href: "/about" },
  capabilities: { label: "Services", items: [
    { label: "All Services",                               href: "/services" },
    { label: "Marine Construction",                        href: "/services/marine-construction" },
    { label: "Marine Engineering",                         href: "/services/engineering" },
    { label: "Dredging",                                   href: "/services/dredging" },
    { label: "Underwater Inspections",                     href: "/services/inspections" },
    { label: "Commercial Diving",                          href: "/services/diving" },
  ]},
  markets:      { label: "Markets",     href: "/markets" },
  projects:     { label: "Projects",    href: "/projects/featured-work" },
  contact:      { label: "Contact",     href: "/contact" },
};

// NOTE: general email and emergency-response line pending client verification.
// Both locations per Kevin's round 1 review (#13). The HQ street address is
// mirrored in app/seo.ts (organizationJsonLd) — keep the two in sync.
const CONTACT = {
  phone: "845-328-3178",
  email: "info@coastalengineeringgroup.com",
  hq: "Coastal Engineering Group",
  addressLine1: "1 Schradin Hill",
  addressLine2: "Greenwood Lake, NY 10925",
  locations: [
    { name: "New York Headquarters", line1: "1 Schradin Hill", line2: "Greenwood Lake, NY 10925" },
    { name: "Northern Florida Facility", line1: "1801 E 30th Street", line2: "Jacksonville FL, 32206" },
  ],
  hours: "Mon–Fri  7:00–17:00 ET",
  emergency: "Emergency Marine Response",
  emergency247: "24/7 Emergency Response",
  // Kevin, round 1 #16. Taken from the company's current site
  // (coastalengineeringllc.com, same phone and HQ); Kevin to confirm. The
  // footer and contact page show the LinkedIn link only when this is set.
  linkedin: "https://www.linkedin.com/company/coastal-engineering-llc/",
  // Review note #191; both are linked from the company's current site. Mirrored
  // in lib/content.ts (SOCIAL_DEFAULTS) and app/seo.ts.
  facebook: "https://www.facebook.com/coastalengineeringllc/",
  instagram: "https://www.instagram.com/coastalengineeringllc/",
};

if (CEG_DB && CEG_DB.contact) {
  const c = CEG_DB.contact;
  Object.assign(CONTACT, { phone: c.phone, email: c.email, linkedin: c.linkedin, facebook: c.facebook ?? CONTACT.facebook, instagram: c.instagram ?? CONTACT.instagram, locations: c.locations });
  if (c.locations[0]) {
    CONTACT.addressLine1 = c.locations[0].line1;
    CONTACT.addressLine2 = c.locations[0].line2;
  }
}

// Careers. The page shows the heading, the lede, and the open positions only
// (review note #192). `url` is the job's own posting; without one, Apply opens
// the full job board.
const CAREERS = {
  pitch: "Build Your Career on the Water",
  lede: "Coastal Engineering Group is building a team for complex marine infrastructure work throughout the Eastern United States. We are looking for engineers, project managers, commercial divers, dredging professionals, operators, field leaders, and shared-services professionals who want meaningful responsibility and the opportunity to grow with the company.",
  jobBoard: "https://recruiting.paylocity.com/recruiting/jobs/All/cba41ccd-2895-44b0-95c2-11f927489109/COASTAL-ENGINEERING-LLC",
  openRoles: [
    { title: "Senior Marine and Waterfront Engineer, PE", division: "Engineering", location: "Greenwood Lake, NY", type: "Full-time", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/4520115", description: "Senior engineering role for a licensed Professional Engineer covering marine and waterfront projects." },
    { title: "Engineer Diver", division: "Engineering", location: "Greenwood Lake, NY", type: "Full-time", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/4439173", description: "Provide engineering and technical expertise for underwater inspection, assessment, and marine construction projects." },
    { title: "Project Manager, Marine Construction", division: "Construction", location: "Jacksonville, FL", type: "Full-time", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/4658549", description: "Lead marine and underwater construction projects from planning through completion." },
    { title: "Estimator, Marine Construction", division: "Construction", location: "Jacksonville, FL", type: "Full-time", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/4658742", description: "Lead estimating and preconstruction for marine construction work throughout the East Coast." },
    { title: "Project Assistant", division: "Construction", location: "Jacksonville, FL", type: "Full-time", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/4658506", description: "Provide administrative, document control, and record-keeping support to project managers." },
    { title: "Dive Supervisor", division: "Diving", location: "New York", type: "Full-time", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/3950573", description: "Lead the dive team and its safety on site, keep operations in line with OSHA, EM 385, and ADCI requirements, and complete daily reports." },
    { title: "Dive Supervisor", division: "Diving", location: "New Jersey", type: "Full-time", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/4529143", description: "Lead the dive team and its safety on site, keep operations in line with OSHA, EM 385, and ADCI requirements, and complete daily reports." },
    { title: "Dive Supervisor", division: "Diving", location: "Jacksonville, FL", type: "", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/4017289", description: "Lead the dive team and its safety on site, keep operations in line with OSHA, EM 385, and ADCI requirements, and complete daily reports." },
    { title: "Commercial Diver / Shop Technician", division: "Diving", location: "Greenwood Lake, NY", type: "Full-time", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/4658590", description: "A hybrid role that splits time between diving in the field and work in the shop." },
    { title: "Diver", division: "Diving", location: "New York", type: "", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/3950375", description: "Commercial diving for construction, inspection, and maintenance work, including setting up, operating, and breaking down dive stations." },
    { title: "Diver", division: "Diving", location: "Jacksonville, FL", type: "Contract", url: "https://recruiting.paylocity.com/Recruiting/Jobs/Details/4017270", description: "Commercial diving for construction, inspection, and maintenance work, including setting up, operating, and breaking down dive stations." },
  ],
};

if (CEG_DB) CAREERS.openRoles = CEG_DB.openRoles;

// Page text edited in the dashboard (Pages → Edit page text).
const CEG_TEXT = (CEG_DB && CEG_DB.text) || null;
if (CEG_TEXT) {
  STATS.splice(0, STATS.length, ...CEG_TEXT.stats);
  CERTS.splice(0, CERTS.length, ...CEG_TEXT.certs);
  CLIENTS.splice(0, CLIENTS.length, ...CEG_TEXT.clients);
  Object.assign(CAREERS, { pitch: CEG_TEXT.careers.pitch, lede: CEG_TEXT.careers.lede });
  CONTACT.hours = CEG_TEXT.hours;
}

window.CEG_DATA = { CAPABILITIES, DIVISIONS, MARKETS, PROJECTS, STATES_WORKED, CERTS, CLIENTS, STATS, LICENSED_STATES, NAV, CONTACT, CAREERS };
