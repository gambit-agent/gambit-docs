/**
 * Copies the guides and their images from the Gambit repository into this site:
 *
 *   bun run sync              reads ../gambit
 *   bun run sync <folder>     reads another checkout
 *
 * The site is built from the copies, so commit what this changes.
 */
import { existsSync } from "node:fs"
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

import { allDocs, contentName, overview } from "../lib/docs"

const site = path.resolve(import.meta.dirname, "..")
const gambit = path.resolve(process.argv[2] ?? path.join(site, "../gambit"))
const contentDir = path.join(site, "content/docs")
const imageDir = path.join(site, "public/images")

/** Images the landing page shows. Those of the guides are found by themselves. */
const LANDING_IMAGES = [
  "conversation.png",
  "activity.png",
  "changes.png",
  "review.png",
]

/** Parts of the README that make up /docs. The rest is on the landing page or a page of its own. */
const OVERVIEW_PARTS = ["Start", "What Gambit may do", "Good to know"]

function section(markdown: string, heading: string): string {
  const parts = markdown.split(/^(?=## )/m)
  const found = parts.find((part) => part.startsWith(`## ${heading}\n`))
  if (!found)
    throw new Error(
      `README.md has no "## ${heading}" any more. Update OVERVIEW_PARTS.`
    )
  return found.trim()
}

if (!existsSync(path.join(gambit, "INSTALL.md"))) {
  console.error(
    `No Gambit repository in ${gambit}. Give its folder: bun run sync <folder>`
  )
  process.exit(1)
}

const read = async (file: string) =>
  (await readFile(path.join(gambit, file), "utf8")).replaceAll("\r\n", "\n")

await rm(contentDir, { recursive: true, force: true })
await rm(imageDir, { recursive: true, force: true })
await mkdir(contentDir, { recursive: true })
await mkdir(imageDir, { recursive: true })

const images = new Set(LANDING_IMAGES)
for (const page of allDocs) {
  let markdown = await read(page.source)
  if (page === overview) {
    const parts = OVERVIEW_PARTS.map((heading) => section(markdown, heading))
    markdown = `# ${page.title}\n\n${parts.join("\n\n")}\n`
  }
  if (page.source === "CHANGELOG.md") {
    markdown = markdown
      .replace(/^## \[Unreleased\]\n+(?=## )/m, "")
      .replace(/^## \[(.+?)\]/gm, "## $1")
  }
  for (const [, name] of markdown.matchAll(
    /\]\((?:docs\/)?images\/([^)\s]+)\)/g
  ))
    images.add(name)
  await writeFile(path.join(contentDir, `${contentName(page)}.md`), markdown)
}

const sizes: Record<string, { width: number; height: number }> = {}
for (const name of [...images].sort()) {
  const out = name.replace(/\.\w+$/, ".webp")
  // Lossless, because these are pictures of text.
  const { width, height } = await sharp(path.join(gambit, "docs/images", name))
    .webp({ lossless: true, effort: 6 })
    .toFile(path.join(imageDir, out))
  sizes[name] = { width, height }
}
await writeFile(
  path.join(site, "content/images.json"),
  JSON.stringify(sizes, null, 2) + "\n"
)

const social = path.join(gambit, "docs/images/social-preview.png")
if (existsSync(social))
  await copyFile(social, path.join(site, "app/opengraph-image.png"))

const release = (await read("CHANGELOG.md")).match(
  /^## \[(\d[^\]]*)\] — (\S+)/m
)
if (!release)
  throw new Error(
    "CHANGELOG.md has no release of the form ## [1.2.3] — 2026-01-01"
  )
await writeFile(
  path.join(site, "content/source.json"),
  JSON.stringify({ version: release[1], released: release[2] }, null, 2) + "\n"
)

console.log(
  `Gambit ${release[1]}: ${allDocs.length} pages, ${images.size} images`
)
