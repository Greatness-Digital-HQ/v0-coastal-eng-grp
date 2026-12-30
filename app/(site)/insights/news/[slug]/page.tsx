import type { Metadata } from "next"
import { notFound } from "next/navigation"
import CegPage from "@/app/CegPage"
import { detailMetadata, articleJsonLd, breadcrumbJsonLd, metaDescription, pageTitle } from "@/app/seo"
import { findArticle } from "@/app/content-seo"

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const a = await findArticle(slug)
  if (!a) notFound()
  return detailMetadata({
    title: a.metaTitle ?? pageTitle(a.title),
    description: metaDescription(a.description),
    path: `/insights/news/${a.slug}`,
    image: a.image,
    type: "article",
  })
}

export default async function NewsDetailPage({ params }: Params) {
  const { slug } = await params
  const a = await findArticle(slug)
  if (!a) notFound()
  const jsonLd = [articleJsonLd({ ...a, description: metaDescription(a.description) }), breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "News & Insights", path: "/insights/news" },
    { name: a.title, path: `/insights/news/${slug}` },
  ])]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CegPage app="news-detail-app" label="Article page" extraData={["news-data"]} slug={slug} />
    </>
  )
}
