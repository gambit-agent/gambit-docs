"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef } from "react"

import { allDocs, docGroups, docHref, overview, type DocPage } from "@/lib/docs"

function Pages({ onPick }: { onPick?: () => void }) {
  const path = usePathname()
  const link = (page: DocPage) => (
    <li key={page.slug}>
      <Link
        href={docHref(page)}
        aria-current={path === docHref(page) ? "page" : undefined}
        onClick={onPick}
      >
        {page.title}
      </Link>
    </li>
  )
  return docGroups.map(({ label, pages }, i) => (
    <div key={label}>
      <p>{label}</p>
      <ul>
        {i === 0 && link(overview)}
        {pages.map(link)}
      </ul>
    </div>
  ))
}

export function DocNav() {
  const path = usePathname()
  const menu = useRef<HTMLDetailsElement>(null)
  const title = allDocs.find((page) => docHref(page) === path)?.title ?? "Docs"
  return (
    <>
      <nav aria-label="Docs" className="doc-nav max-lg:hidden">
        <Pages />
      </nav>
      <details ref={menu} className="doc-menu lg:hidden">
        <summary>
          <span className="text-mute">Docs /</span> {title}
        </summary>
        <nav aria-label="Docs" className="doc-nav">
          <Pages onPick={() => menu.current?.removeAttribute("open")} />
        </nav>
      </details>
    </>
  )
}
