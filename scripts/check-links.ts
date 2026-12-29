/**
 * Finds links on this site that lead to a page or heading that does not exist:
 *
 *   bun run check-links
 *
 * Headings of the guides change in the Gambit repository, and the start page links to them.
 */
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

import { visit } from "unist-util-visit"

import { allDocs, docHref } from "../lib/docs"
import { wall } from "../lib/features"
import { loadDoc } from "../lib/markdown"

const site = path.resolve(import.meta.dirname, "..")
const ids = new Map<string, Set<string>>()
const links: { from: string; href: string }[] = []

for (const page of allDocs) {
  const here = docHref(page)
  const doc = await loadDoc(page)
  ids.set(here, new Set(doc.headings.map(({ id }) => id)))
  visit(doc.tree, "element", (node) => {
    if (node.tagName !== "a") return
    const href = String(node.properties.href)
    links.push({ from: here, href: href.startsWith("#") ? here + href : href })
  })
}
for (const { name, href } of wall.flatMap(({ features }) => features))
  links.push({ from: `"${name}" in lib/features.ts`, href })
for (const folder of ["app", "components"])
  for (const file of await readdir(path.join(site, folder), {
    recursive: true,
  })) {
    if (!file.endsWith(".tsx")) continue
    const from = path.posix.join(folder, file.replaceAll("\\", "/"))
    const text = await readFile(path.join(site, from), "utf8")
    for (const [, href] of text.matchAll(/href="(\/docs[^"]*)"/g))
      links.push({ from, href })
  }

const broken = links.filter(({ href }) => {
  if (!/^\/docs(?=[/#]|$)/.test(href)) return false
  const [page, id] = href.split("#")
  const known = ids.get(page)
  return !known || (id && !known.has(decodeURIComponent(id)))
})
for (const { from, href } of broken) console.log(`- ${from} links to ${href}`)
// Another code than that of a crash.
if (broken.length) process.exit(2)
console.error(`${links.length} links, none broken`)
