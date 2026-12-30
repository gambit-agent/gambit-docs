import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import { unified } from "unified"
import { visit } from "unist-util-visit"

import {
  allDocs,
  docGroups,
  docHref,
  markdownHref,
  overview,
  type DocPage,
} from "./docs"
import { readDoc, resolveLink } from "./markdown"
import { REPO_URL, SITE_URL, VERSION } from "./site"

/**
 * The Markdown a page is made from. Links and images get full addresses, since the text is read
 * away from this site.
 */
export async function pageMarkdown(page: DocPage): Promise<string> {
  let markdown = await readDoc(page)
  const edits: { start: number; end: number; url: string }[] = []

  const tree = unified().use(remarkParse).use(remarkGfm).parse(markdown)
  visit(tree, (node) => {
    if (
      node.type !== "link" &&
      node.type !== "image" &&
      node.type !== "definition"
    )
      return
    const url =
      node.type === "image" ? imageHref(node.url) : linkHref(node.url, page)
    if (url === node.url) return
    // The address comes after the text of a link, which can be the same.
    const from =
      ("children" in node && node.children.at(-1)?.position?.end.offset) ||
      node.position!.start.offset!
    const end = node.position!.end.offset!
    const at = markdown.slice(from, end).lastIndexOf(node.url)
    if (at < 0) throw new Error(`Cannot find ${node.url} in ${page.source}`)
    edits.push({ start: from + at, end: from + at + node.url.length, url })
  })
  // From the end, so that the places of the others stay right. An image can be inside a link.
  for (const { start, end, url } of edits.sort((a, b) => b.start - a.start))
    markdown = markdown.slice(0, start) + url + markdown.slice(end)
  return markdown
}

function linkHref(href: string, page: DocPage) {
  const to = resolveLink(href, page)
  if (to.startsWith("#")) return SITE_URL + docHref(page) + to
  return to.startsWith("/") ? SITE_URL + to : to
}

/** The site has all images of the guides in one folder, as WebP. */
const imageHref = (src: string) =>
  /^[a-z]+:/i.test(src)
    ? src
    : `${SITE_URL}/images/${src
        .split("/")
        .at(-1)!
        .replace(/\.\w+$/, ".webp")}`

/** What stands above a page that is read on its own: where it is from, and where the others are. */
export const pageIntro = (page: DocPage) =>
  `> From the docs of Gambit ${VERSION}, a coding agent for the terminal: ${SITE_URL}${docHref(page)}\n` +
  `> All pages: ${SITE_URL}/llms.txt\n\n`

const ABOUT = `# Gambit

> Gambit is a coding agent for the terminal. It is written in Blood, open source under the MIT licence, and works with the model provider you connect.

These are the docs of version ${VERSION}. The source code is at ${REPO_URL}.
`

/** https://llmstxt.org */
export function llmsIndex(): string {
  const line = (page: DocPage) =>
    `- [${page.title}](${SITE_URL}${markdownHref(page)}): ${page.description}`
  const groups = docGroups.map(({ label, pages }, at) => {
    const all = at === 0 ? [overview, ...pages] : pages
    return `## ${label}\n\n${all.map(line).join("\n")}\n`
  })
  return [
    ABOUT,
    `All guides in one file: ${SITE_URL}/llms-full.txt\n`,
    ...groups,
  ].join("\n")
}

/** All guides. The changelog is left out: what old releases did is no answer to how Gambit works. */
export async function llmsFull(): Promise<string> {
  const pages = allDocs.filter(({ slug }) => slug !== "changelog")
  const texts = await Promise.all(
    pages.map(
      async (page) =>
        `---\n\nSource: ${SITE_URL}${docHref(page)}\n\n${await pageMarkdown(page)}`
    )
  )
  return [
    ABOUT,
    `The changelog is not in this file: ${SITE_URL}/docs/changelog.md\n`,
    ...texts,
  ].join("\n")
}
