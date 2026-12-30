import { readFile } from "node:fs/promises"
import path from "node:path"

import GithubSlugger from "github-slugger"
import type { Element, Root, RootContent } from "hast"
import { toString } from "hast-util-to-string"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { createHighlighter, type Highlighter } from "shiki"
import { unified } from "unified"
import { visit } from "unist-util-visit"

import { allDocs, contentName, docHref, type DocPage } from "./docs"
import { shikiTheme } from "./shiki-theme"
import { REPO_URL } from "./site"

export type Heading = { id: string; text: string; level: number }
export type Section = { id: string; heading: string; text: string }
export type Doc = {
  title: string
  tree: Root
  headings: Heading[]
  sections: Section[]
}

const LANGUAGES = ["bash", "powershell", "json", "lua", "yaml", "markdown"]
let highlighter: Promise<Highlighter> | undefined

const pageBySource = new Map(allDocs.map((page) => [page.source, page]))

/** Where a link of a guide leads on this site, or on GitHub when the site has no such page. */
export function resolveLink(href: string, from: DocPage): string {
  if (/^([a-z]+:|#|\/)/i.test(href)) return href
  const [file, hash] = href.split("#")
  const source = path.posix.normalize(
    path.posix.join(path.posix.dirname(from.source), file)
  )
  const page = pageBySource.get(source)
  if (!page) return `${REPO_URL}/blob/main/${source}${hash ? `#${hash}` : ""}`
  // The list of guides in the README is the side navigation here.
  const keepHash = hash && page.source !== "README.md"
  return docHref(page) + (keepHash ? `#${hash}` : "")
}

export const readDoc = (page: DocPage) =>
  readFile(
    path.join(process.cwd(), "content/docs", `${contentName(page)}.md`),
    "utf8"
  )

export async function loadDoc(page: DocPage): Promise<Doc> {
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkRehype)
  const tree = (await processor.run(
    processor.parse(await readDoc(page))
  )) as Root

  const title = tree.children.find(
    (node) => node.type === "element" && node.tagName === "h1"
  )
  tree.children = tree.children.filter((node) => node !== title)

  const slugger = new GithubSlugger()
  // GitHub counts the title, too, so a later heading of the same name gets the same number.
  if (title) slugger.slug(toString(title))
  const headings: Heading[] = []
  const sections: Section[] = [{ id: "", heading: page.title, text: "" }]
  for (const node of tree.children) {
    if (node.type === "element" && /^h[2-4]$/.test(node.tagName)) {
      const text = toString(node)
      const id = slugger.slug(text)
      node.properties.id = id
      headings.push({ id, text, level: Number(node.tagName[1]) })
      sections.push({ id, heading: text, text: "" })
    } else {
      sections.at(-1)!.text += ` ${plainText(node)}`
    }
  }
  for (const section of sections)
    section.text = section.text.replace(/\s+/g, " ").trim()

  visit(tree, "element", (node) => {
    if (node.tagName === "a")
      node.properties.href = resolveLink(String(node.properties.href), page)
  })
  await highlight(tree)
  return {
    title: title ? toString(title) : page.title,
    tree,
    headings,
    sections,
  }
}

/** Text with a space between cells and lines, which `toString` leaves out. */
function plainText(node: RootContent): string {
  if (node.type === "text") return node.value
  if (node.type !== "element") return ""
  const between = /^(td|th|tr|li|p)$/.test(node.tagName) ? " " : ""
  return (
    node.children.map((child) => plainText(child as RootContent)).join("") +
    between
  )
}

async function highlight(tree: Root) {
  highlighter ??= createHighlighter({ themes: [shikiTheme], langs: LANGUAGES })
  const shiki = await highlighter
  visit(tree, "element", (node, index, parent) => {
    const code = node.children[0]
    if (
      node.tagName !== "pre" ||
      code?.type !== "element" ||
      !parent ||
      index === undefined
    )
      return
    const language = String(
      (code.properties.className as string[] | undefined)?.[0] ?? ""
    ).slice(9)
    const source = toString(code).replace(/\n$/, "")
    const lang = LANGUAGES.includes(language) ? language : "text"
    const pre = shiki.codeToHast(source, { lang, theme: shikiTheme.name })
      .children[0] as Element
    pre.properties = { dataSource: source, dataLanguage: language }
    parent.children[index] = pre
    return "skip"
  })
}
