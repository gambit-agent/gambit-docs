import Link from "next/link"
import { ArrowRight, BookOpen, Boxes, PlugZap, Wrench } from "lucide-react"

import { docsNav } from "@/lib/nav"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { CopyButton } from "@/components/site/copy-button"

const installCmd = "curl -fsSL https://gambit.dev/install | sh"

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
]

export default function DocsPage() {
  return (
    <>
      <header className="flex flex-col gap-4 border-b border-border/60 pb-8">
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          <span className="text-primary">[</span> documentation <span className="text-primary">]</span>
        </span>
        <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          <span className="text-gradient">Gambit</span> docs
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Everything you need to put Gambit to work — from your first task to
          orchestrating parallel agents and connecting MCP servers.
        </p>
        <div className="flex w-full max-w-md items-center gap-2 border border-border bg-background/70 p-1.5">
          <code className="flex-1 truncate px-2 text-xs text-foreground/80">
            <span className="text-primary">$</span> {installCmd}
          </code>
          <CopyButton value={installCmd} label="install command" />
        </div>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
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
        <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          All sections
        </h2>
        <div className="flex flex-col gap-8">
          {docsNav.map((group) => (
            <div key={group.label} className="flex flex-col gap-3">
              <p className="text-xs font-medium uppercase tracking-wider text-primary">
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
