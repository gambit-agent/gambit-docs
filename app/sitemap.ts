import type { MetadataRoute } from "next"

import source from "@/content/source.json"
import { allDocs, docHref } from "@/lib/docs"
import { SITE_URL } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/benchmarks", ...allDocs.map(docHref)].map((path) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    lastModified: source.released,
  }))
}
