"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft, ArrowRight, GitFork, Menu, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { gambitRepositoryUrl } from "@/lib/gambit"
import { docsNav, getDocByPath } from "@/lib/nav"
import { Logo } from "@/components/site/logo"
import { ThemeToggle } from "@/components/site/theme-toggle"

function SidebarLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <nav className="flex flex-col gap-6">
      {docsNav.map((group) => (
        <div key={group.label} className="flex flex-col gap-1.5">
          <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            {group.label}
          </p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = pathname === item.href
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex flex-col gap-0.5 border px-3 py-1.5 text-xs transition-colors",
                      active
                        ? "border-primary/35 bg-primary/5 text-foreground"
                        : "border-transparent text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground"
                    )}
                  >
                    <span className="font-medium">{item.title}</span>
                    {active && item.description ? (
                      <span className="text-[11px] leading-relaxed text-muted-foreground">
                        {item.description}
                      </span>
                    ) : null}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function Pager() {
  const pathname = usePathname()
  const { prev, next } = getDocByPath(pathname)

  if (!prev && !next) return null

  return (
    <nav className="mt-16 grid gap-3 border-t border-border/60 pt-6 sm:grid-cols-2">
      {prev ? (
        <Link
          href={prev.href}
          className="group flex flex-col gap-1 border border-border bg-card/40 p-4 transition-colors hover:border-primary/40 hover:bg-card/70"
        >
          <span className="flex items-center gap-1 text-[11px] tracking-wider text-muted-foreground uppercase">
            <ArrowLeft className="size-3" /> previous
          </span>
          <span className="text-sm font-medium">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={next.href}
          className="group flex flex-col gap-1 border border-border bg-card/40 p-4 text-right transition-colors hover:border-primary/40 hover:bg-card/70"
        >
          <span className="flex items-center justify-end gap-1 text-[11px] tracking-wider text-muted-foreground uppercase">
            next <ArrowRight className="size-3" />
          </span>
          <span className="text-sm font-medium">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  )
}

export function DocsChrome({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="min-h-svh">
      {/* topbar */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setOpen(true)}
              className="inline-flex size-8 items-center justify-center border border-border bg-background/60 text-foreground lg:hidden"
            >
              <Menu className="size-4" />
            </button>
            <Link href="/" className="transition-opacity hover:opacity-80">
              <Logo />
            </Link>
            <span className="hidden text-[11px] tracking-wider text-muted-foreground uppercase sm:inline">
              / docs
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a
              href={gambitRepositoryUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="inline-flex size-8 items-center justify-center border border-border bg-background/60 text-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <GitFork className="size-3.5" />
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-8 px-4 pt-14 sm:px-6">
        {/* desktop sidebar */}
        <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-64 shrink-0 overflow-y-auto py-8 lg:block">
          <SidebarLinks />
        </aside>

        {/* mobile drawer */}
        {open ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <aside className="absolute top-0 left-0 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-border bg-background p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <Logo />
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setOpen(false)}
                  className="inline-flex size-8 items-center justify-center border border-border text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              <SidebarLinks onNavigate={() => setOpen(false)} />
            </aside>
          </div>
        ) : null}

        {/* content */}
        <main className="min-w-0 flex-1 py-8">
          <div className="mx-auto flex max-w-3xl flex-col gap-8">
            {children}
            <Pager />
          </div>
        </main>
      </div>
    </div>
  )
}
