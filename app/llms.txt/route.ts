import { PAGE_SEO, SITE } from "@/app/seo"
import { SERVICE_SEO } from "@/app/(site)/services/service-seo"
import { projectSeo } from "@/app/content-seo"

// /llms.txt: a plain-text guide to the site for AI assistants and answer
// engines (llmstxt.org), many of which don't run the JavaScript the pages are
// drawn with. Built from the same titles and descriptions as the page metadata.

export const revalidate = 3600

export async function GET() {
  const projects = await projectSeo()
  const page = (key: keyof typeof PAGE_SEO) => `- [${PAGE_SEO[key].title}](${SITE}${PAGE_SEO[key].path}): ${PAGE_SEO[key].description}`
  const lines = [
    "# Coastal Engineering Group",
    "",
    `> ${PAGE_SEO.home.description}`,
    "",
    "Veteran-owned marine infrastructure contractor and engineering firm headquartered in Greenwood Lake, NY, with a facility in Jacksonville, FL. Phone 845-328-3178.",
    "",
    "## Services",
    ...Object.values(SERVICE_SEO).map((s) => `- [${s.name}](${SITE}/services/${s.slug}): ${s.metaDescription}`),
    "",
    "## Company",
    page("about"),
    page("leadership"),
    page("safetyQuality"),
    page("markets"),
    page("federal"),
    page("careers"),
    page("contact"),
    "",
    "## Projects",
    page("projects"),
    ...projects.map((p) => `- [${p.title}](${SITE}/projects/${p.slug}): ${p.description}`),
    "",
  ]
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  })
}
