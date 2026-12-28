import type { Metadata } from "next"
import Link from "next/link"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="page flex min-h-[60vh] flex-col justify-center py-20"
      >
        <h1 className="display text-[clamp(3.5rem,13vw,10rem)]">
          <span className="text-red">404.</span> Not here.
        </h1>
        <p className="lead mt-8">
          This page does not exist, or it had an older name. Start with the{" "}
          <Link href="/docs">docs</Link>, or press <kbd>/</kbd> to search them.
        </p>
      </main>
      <SiteFooter />
    </>
  )
}
