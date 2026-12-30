import type { Element } from "hast"
import { toJsxRuntime } from "hast-util-to-jsx-runtime"
import type { Metadata } from "next"
import Link from "next/link"
import { Fragment, jsx, jsxs } from "react/jsx-runtime"

import { allDocs, docHref, markdownHref, type DocPage } from "@/lib/docs"
import { loadDoc } from "@/lib/markdown"
import { REPO_URL } from "@/lib/site"

import { CopyButton } from "./copy-button"
import { PageMenu } from "./page-menu"
import { Shot } from "./shot"
import { Toc } from "./toc"

function heading(Tag: "h2" | "h3" | "h4") {
  return function Heading({ id, children }: React.ComponentProps<"h2">) {
    return (
      <Tag id={id}>
        {children}
        <a href={`#${id}`} className="anchor" aria-label="Link to this part">
          #
        </a>
      </Tag>
    )
  }
}

const components = {
  h2: heading("h2"),
  h3: heading("h3"),
  h4: heading("h4"),
  a({ href = "", children }: React.ComponentProps<"a">) {
    return href.startsWith("/") ? (
      <Link href={href}>{children}</Link>
    ) : (
      <a href={href}>{children}</a>
    )
  },
  // An image stands in a paragraph of its own, and a figure must not be inside a paragraph.
  p({ node, children }: React.ComponentProps<"p"> & { node?: Element }) {
    const only = node?.children.length === 1 ? node.children[0] : undefined
    return only?.type === "element" && only.tagName === "img" ? (
      <>{children}</>
    ) : (
      <p>{children}</p>
    )
  },
  img({ src, alt = "" }: React.ComponentProps<"img">) {
    return <Shot name={String(src).split("/").at(-1)!} alt={alt} />
  },
  table({ children }: React.ComponentProps<"table">) {
    return (
      <div className="table-box" tabIndex={0} role="group" aria-label="Table">
        <table>{children}</table>
      </div>
    )
  },
  pre({
    children,
    "data-source": source = "",
    "data-language": language,
  }: React.ComponentProps<"pre"> & {
    "data-source"?: string
    "data-language"?: string
  }) {
    return (
      <div className="code">
        <div>
          <span>{language}</span>
          <CopyButton text={source} label="Copy this code" />
        </div>
        <pre tabIndex={0}>{children}</pre>
      </div>
    )
  },
}

export function docMetadata(page: DocPage): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: docHref(page),
      types: { "text/markdown": markdownHref(page) },
    },
    openGraph: {
      type: "article",
      siteName: "Gambit",
      title: `${page.title} · Gambit`,
      description: page.description,
      url: docHref(page),
      // A page with its own openGraph does not inherit the picture of the start page.
      images: { url: "/opengraph-image.png", width: 1280, height: 640 },
    },
  }
}

export async function DocPageView({ page }: { page: DocPage }) {
  const { title, tree, headings } = await loadDoc(page)
  const at = allDocs.indexOf(page)
  const before = allDocs[at - 1]
  const after = allDocs[at + 1]
  // Every release has the same parts, so the changelog only lists the releases.
  const deepest = page.slug === "changelog" ? 2 : 3

  return (
    <div className="doc">
      <main id="main" className="min-w-0">
        <article>
          <header className="doc-head">
            <h1 className="display">{title}</h1>
            <PageMenu markdown={markdownHref(page)} />
          </header>
          <div className="prose">
            {toJsxRuntime(tree, {
              Fragment,
              jsx,
              jsxs,
              components,
              passNode: true,
            })}
          </div>
        </article>
        <p className="doc-source">
          <a href={`${REPO_URL}/blob/main/${page.source}`}>
            Improve this page on GitHub
          </a>
        </p>
        <nav aria-label="Next and previous page" className="doc-turn">
          {before && (
            <Link href={docHref(before)} rel="prev">
              <span>Before</span> {before.title}
            </Link>
          )}
          {after && (
            <Link
              href={docHref(after)}
              rel="next"
              className="ml-auto text-right"
            >
              <span>Next</span> {after.title}
            </Link>
          )}
        </nav>
      </main>
      <Toc headings={headings.filter(({ level }) => level <= deepest)} />
    </div>
  )
}
