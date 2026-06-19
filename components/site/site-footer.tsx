import Link from "next/link"
import { GitFork } from "lucide-react"

import { docsNav } from "@/lib/nav"
import { gambitRepositoryUrl } from "@/lib/gambit"
import { Logo } from "@/components/site/logo"

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Logo />
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              A terminal coding agent for reading, patching, running shell
              commands, delegating work, and calling MCP tools.
            </p>
            <a
              href={gambitRepositoryUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <GitFork className="size-3.5" />
              GitHub
            </a>
          </div>

          {docsNav.map((group) => (
            <div key={group.label} className="space-y-3">
              <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                {group.label}
              </p>
              <ul className="space-y-2">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border/60 pt-6 text-[11px] text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Gambit.</p>
          <p className="flex items-center gap-1.5">
            <span className="size-1.5 bg-primary" />
            Press <kbd className="border border-border px-1 py-px">d</kbd> to
            toggle theme
          </p>
        </div>
      </div>
    </footer>
  )
}
