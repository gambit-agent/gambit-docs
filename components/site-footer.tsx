import Link from "next/link"

import { BLOOD_URL, RELEASES_URL, REPO_URL } from "@/lib/site"

import { Logo } from "./logo"

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Logo className="h-5 w-auto text-red" />
      <nav aria-label="More" className="flex flex-wrap gap-x-7 gap-y-2">
        <Link href="/docs">Docs</Link>
        <Link href="/benchmarks">Benchmarks</Link>
        <Link href="/docs/changelog">Changelog</Link>
        <a href={REPO_URL}>GitHub</a>
        <a href={RELEASES_URL}>Releases</a>
        <a href={BLOOD_URL}>Blood</a>
      </nav>
      <p>
        MIT licensed. Set in Anton and OpenMono, both under the SIL Open Font
        License. Ink photo by Cassi Josh on Unsplash.
      </p>
    </footer>
  )
}
