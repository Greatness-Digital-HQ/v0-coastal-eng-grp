import type { Metadata } from "next"
import { notFound } from "next/navigation"
import CegPage from "@/app/CegPage"
import { detailMetadata, breadcrumbJsonLd, metaDescription, pageTitle } from "@/app/seo"
import { findProject } from "@/app/content-seo"

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const p = await findProject(slug)
  if (!p) notFound()
  return detailMetadata({
    title: p.metaTitle ?? pageTitle(p.title),
    description: metaDescription(p.description),
    path: `/projects/${p.slug}`,
    image: p.image,
  })
}

export default async function ProjectDetailPage({ params }: Params) {
  const { slug } = await params
  const p = await findProject(slug)
  if (!p) notFound()
  const jsonLd = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects/featured-work" },
    { name: p.title, path: `/projects/${slug}` },
  ])
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CegPage app="project-detail-app" label="Project detail page" slug={slug} />
    </>
  )
}
