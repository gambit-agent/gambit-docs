import { allDocs, docHref } from "@/lib/docs"
import { loadDoc } from "@/lib/markdown"

export const dynamic = "force-static"

export type SearchEntry = {
  page: string
  heading: string
  href: string
  text: string
}

export async function GET() {
  const pages = await Promise.all(
    allDocs.map(async (page): Promise<SearchEntry[]> => {
      const { sections } = await loadDoc(page)
      return sections
        .filter(({ id, text }) => id || text)
        .map(({ id, heading, text }) => ({
          page: page.title,
          heading,
          href: docHref(page) + (id && `#${id}`),
          text,
        }))
    })
  )
  return Response.json(pages.flat())
}
