import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants.js"
import { buildCeg } from "./scripts/build-ceg.mjs"

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // Read at run time by lib/ceg-render.ts.
  outputFileTracingIncludes: {
    "/**": ["./public/ceg-dist/*.js", "./public/vendor/react.js", "./lib/vendor/react-dom-server.js"],
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // No other site may show the dashboard in a frame (clickjacking).
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Frame-Options", value: "DENY" }],
      },
      // Compiled site scripts carry a content hash in their name (see
      // scripts/build-ceg.mjs), so browsers can keep them for good.
      {
        source: "/ceg-dist/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Photos and vendor bundles keep their names when replaced, so cache
      // them for a day and refresh in the background after that.
      {
        source: "/:dir(assets|vendor)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ]
  },
  async redirects() {
    return [
      // The inquiry page was renamed /request-a-bid -> /contact per the client
      // edit package (Section 18). Single-hop and query-preserving so campaign
      // parameters survive. `statusCode: 301` rather than `permanent: true`
      // because the latter emits a 308; the edit package specifies a 301, and
      // 301 is the more broadly understood permanent redirect for crawlers.
      // Section addresses without a page of their own.
      { source: "/projects", destination: "/projects/featured-work", statusCode: 301 },
      { source: "/insights", destination: "/insights/news", statusCode: 301 },
      { source: "/request-a-bid", destination: "/contact", statusCode: 301 },
      // Fleet & Marine Support was dropped from the five services in Dec 2026.
      { source: "/services/marine-services", destination: "/services", statusCode: 301 },
      // Marine Construction moved to a clearer address in Dec 2026.
      { source: "/services/construction", destination: "/services/marine-construction", statusCode: 301 },
      // Pages on Coastal's old site at this domain (from its pages-sitemap.xml,
      // Dec 28, 2026), each sent to the closest page on the new site so saved
      // links and search results keep working after launch.
      { source: "/capabilities", destination: "/services", statusCode: 301 },
      { source: "/qa-qc-services", destination: "/safety-quality", statusCode: 301 },
      { source: "/bulkheads-piers-seawalls", destination: "/services/marine-construction", statusCode: 301 },
      { source: "/scanning-rov-technical-services", destination: "/services/inspections", statusCode: 301 },
      { source: "/salvage", destination: "/services/diving", statusCode: 301 },
      { source: "/dams-reservoirs", destination: "/markets", statusCode: 301 },
      { source: "/bridges-culverts", destination: "/markets", statusCode: 301 },
      { source: "/water-wastewater", destination: "/markets", statusCode: 301 },
      { source: "/project-portfolio", destination: "/projects/featured-work", statusCode: 301 },
      { source: "/projects-2023-updated", destination: "/projects/featured-work", statusCode: 301 },
      { source: "/team-4", destination: "/leadership", statusCode: 301 },
      { source: "/contact-8", destination: "/contact", statusCode: 301 },
      { source: "/engineerdiverprogram", destination: "/careers", statusCode: 301 },
    ]
  },
}

// Compile public/ceg/*.jsx before building or serving (app/CegPage.tsx imports
// the result). Done here rather than in package.json because the Vercel
// project runs its own build command.
export default function config(phase) {
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) buildCeg()
  return nextConfig
}
