import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { installCommands } from "@/lib/gambit"
import { buttonVariants } from "@/components/ui/button"
import { CopyButton } from "@/components/site/copy-button"

export function CTA() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden border border-border bg-card/60 p-8 sm:p-14">
          {/* grid */}
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="bg-grid absolute inset-0 opacity-30" />
          </div>

          <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
            <span className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
              <span className="text-primary">[</span> start shipping{" "}
              <span className="text-primary">]</span>
            </span>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Install Gambit. <br />
              Put it to work today.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Install the CLI, add an OpenRouter key or supported Codex auth,
              and run Gambit in your terminal against your own workspace.
            </p>

            <div className="flex w-full max-w-md items-center gap-2 border border-border bg-background/70 p-1.5">
              <code className="flex-1 truncate px-2 text-xs text-foreground/80">
                <span className="text-primary">$</span> {installCommands.bash}
              </code>
              <CopyButton
                value={installCommands.bash}
                label="install command"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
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
                Browse docs
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
