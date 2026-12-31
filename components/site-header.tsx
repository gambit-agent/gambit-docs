import Link from "next/link"

import { REPO_URL } from "@/lib/site"

import { Logo } from "./logo"
import { Search } from "./search"

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" aria-label="Gambit, start page" className="text-red">
        <Logo className="h-5 w-auto" />
      </Link>
      <nav aria-label="Site" className="flex items-center gap-4 sm:gap-7">
        <Link href="/docs">Docs</Link>
        <Link href="/benchmarks" className="max-sm:hidden">
          Benchmarks
        </Link>
        <Link href="/docs/changelog" className="max-md:hidden">
          Changelog
        </Link>
        <a href={REPO_URL} className="max-[23rem]:hidden">
          GitHub
        </a>
        <Search />
      </nav>
    </header>
  )
}
