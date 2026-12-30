import { allDocs, contentName, docHref } from "@/lib/docs"
import { pageIntro, pageMarkdown } from "@/lib/llms"
import { SITE_URL } from "@/lib/site"

export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return allDocs.map((page) => ({ slug: contentName(page) }))
}

/** /docs/<slug>.md, see next.config.ts. */
export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const page = allDocs.find((page) => contentName(page) === slug)
  if (!page) return new Response("Not found\n", { status: 404 })
  return new Response(pageIntro(page) + (await pageMarkdown(page)), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // Search engines should lead people to the page itself.
      "X-Robots-Tag": "noindex",
      Link: `<${SITE_URL}${docHref(page)}>; rel="canonical"`,
    },
  })
}
