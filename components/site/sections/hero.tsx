import Link from "next/link"
import { ArrowRight, Terminal as TerminalIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { coreToolCount, gambitRelease } from "@/lib/gambit"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Terminal, type TerminalLine } from "@/components/site/terminal"

const session: TerminalLine[] = [
  { kind: "muted", text: "# gambit — workspace agent" },
  { kind: "prompt", text: "refactor the auth middleware and add tests" },
  { kind: "tool", text: '→ searchFiles  "auth.*middleware"' },
  { kind: "out", text: "  found 4 files · 12 matches" },
  { kind: "tool", text: "→ patchFile   app/auth/middleware.ts" },
  { kind: "ok", text: "✓ patched 1 file (+38 / −12)" },
  { kind: "tool", text: "→ executeShell  bun test auth" },
  { kind: "ok", text: "✓ 9 passed · 0 failed (1.2s)" },
  { kind: "muted", text: "done — changes verified" },
]

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
      {/* background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid mask-fade-b absolute inset-0 opacity-45" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="flex animate-fade-up flex-col items-start gap-6">
          <Badge variant="primary" className="gap-2">
            <TerminalIcon className="size-3" />
            {gambitRelease.tag} · latest release
          </Badge>

          <h1 className="font-heading text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            <span className="text-primary">The terminal agent</span> <br />
            for careful code changes.
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">
            Gambit is a Bun and OpenTUI coding agent that works in your
            workspace. It reads, searches, patches, runs shell commands,
            delegates to subagents, calls MCP tools, and keeps the report short.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/docs/getting-started"
              className={cn(buttonVariants({ size: "lg" }), "group")}
            >
              Get started
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/docs"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Read the docs
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] tracking-wider text-muted-foreground uppercase">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 bg-primary" /> {coreToolCount} core
              tools
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 bg-primary" /> stdio + streamable-http
              MCP
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 bg-primary" /> 20-agent batch cap
            </span>
          </div>
        </div>

        <div className="relative animate-fade-in lg:pl-6">
          <Terminal
            title="gambit — session"
            lines={session}
            className="rotate-[0.4deg] transition-transform duration-500 hover:rotate-0"
          />
          <div className="mt-3 flex items-center justify-between px-1 text-[11px] tracking-wider text-muted-foreground uppercase">
            <span className="flex items-center gap-1.5">
              <TerminalIcon className="size-3" /> live session
            </span>
            <span>~/.gambit</span>
          </div>
        </div>
      </div>
    </section>
  )
}
