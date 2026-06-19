import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  Boxes,
  History,
  PlugZap,
  SquareTerminal,
  Wrench,
} from "lucide-react"

import { docsNav } from "@/lib/nav"
import { cn } from "@/lib/utils"
import { installCommands } from "@/lib/gambit"
import { buttonVariants } from "@/components/ui/button"
import { CopyButton } from "@/components/site/copy-button"

const quickStart = [
  {
    icon: BookOpen,
    title: "Introduction",
    href: "/docs/introduction",
    description: "Start here — what Gambit is and the ideas behind it.",
  },
  {
    icon: Wrench,
    title: "Tools",
    href: "/docs/tools",
    description: "The built-in tool belt Gambit uses to do real work.",
  },
  {
    icon: SquareTerminal,
    title: "Commands",
    href: "/docs/commands",
    description: "CLI flags, REPL commands, shortcuts, and templates.",
  },
  {
    icon: PlugZap,
    title: "MCP Servers",
    href: "/docs/mcp",
    description: "Connect external tools and resources to Gambit.",
  },
  {
    icon: Boxes,
    title: "Workflows",
    href: "/docs/workflows",
    description: "Orchestrate multi-agent work with a deterministic harness.",
  },
  {
    icon: History,
    title: "Changelog",
    href: "/docs/changelog",
    description:
      "Current release, recent changes, and source changelog status.",
  },
]

export default function DocsPage() {
  return (
    <>
      <header className="flex flex-col gap-4 border-b border-border/60 pb-8">
        <span className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
          <span className="text-primary">[</span> documentation{" "}
          <span className="text-primary">]</span>
        </span>
        <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Gambit docs
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">
          Everything you need to put Gambit to work — from your first task to
          orchestrating parallel agents and connecting MCP servers.
        </p>
        <div className="flex w-full max-w-md items-center gap-2 border border-border bg-background/70 p-1.5">
          <code className="flex-1 truncate px-2 text-xs text-foreground/80">
            <span className="text-primary">$</span> {installCommands.bash}
          </code>
          <CopyButton value={installCommands.bash} label="install command" />
        </div>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="font-heading text-sm font-semibold tracking-wider text-muted-foreground uppercase">
          Quick start
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {quickStart.map((q) => {
            const Icon = q.icon
            return (
              <Link
                key={q.href}
                href={q.href}
                className="group flex items-start gap-3 border border-border bg-card/40 p-4 transition-colors hover:border-primary/40 hover:bg-card/70"
              >
                <span className="grid size-8 shrink-0 place-items-center border border-border bg-background text-primary">
                  <Icon className="size-4" />
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="flex items-center gap-1 text-sm font-semibold">
                    {q.title}
                    <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {q.description}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-heading text-sm font-semibold tracking-wider text-muted-foreground uppercase">
          All sections
        </h2>
        <div className="flex flex-col gap-8">
          {docsNav.map((group) => (
            <div key={group.label} className="flex flex-col gap-3">
              <p className="text-xs font-medium tracking-wider text-primary uppercase">
                {group.label}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex flex-col gap-1 border border-border bg-card/40 p-4 transition-colors hover:border-primary/40 hover:bg-card/70"
                  >
                    <span className="flex items-center gap-1 text-sm font-semibold">
                      {item.title}
                      <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </span>
                    {item.description ? (
                      <span className="text-xs text-muted-foreground">
                        {item.description}
                      </span>
                    ) : null}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start gap-3 border border-border bg-card/40 p-6">
        <h2 className="font-heading text-base font-semibold">
          Ready to build something?
        </h2>
        <p className="text-sm text-muted-foreground">
          Walk through a real task end-to-end and learn the core loop.
        </p>
        <Link
          href="/docs/getting-started"
          className={cn(buttonVariants({ size: "sm" }), "group")}
        >
          Getting started
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </section>
    </>
  )
}
