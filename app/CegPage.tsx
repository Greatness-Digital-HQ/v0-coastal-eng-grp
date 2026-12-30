import CegMount from "@/app/CegMount"
import { renderCeg } from "@/lib/ceg-render"
import { getSiteContent } from "@/lib/content"

type Props = {
  app: string
  label: string
  extraData?: string[]
  serviceKey?: string
  /** The project or article address, for the two detail templates. */
  slug?: string
  heroImage?: string
}

/**
 * A public page: its full text and links in the HTML the server sends, for
 * search engines, AI crawlers and slow connections, with the interactive
 * version (app/CegMount.tsx) mounted over it in the browser.
 */
export default async function CegPage({ slug, ...props }: Props) {
  const html = renderCeg({ ...props, slug, content: await getSiteContent() })
  return <CegMount {...props} useSlug={slug !== undefined} html={html} />
}
