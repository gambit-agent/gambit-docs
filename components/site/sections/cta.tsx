import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { CopyButton } from "@/components/site/copy-button"

const installCmd = "curl -fsSL https://gambit.dev/install | sh"

export function CTA() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden border border-border bg-card/60 p-8 sm:p-14">
          {/* glow + grid */}
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-grid opacity-30" />
            <div className="absolute left-1/2 top-0 h-64 w-[40rem] -translate-x-1/2 glow-primary blur-3xl opacity-60" />
          </div>

          <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              <span className="text-primary">[</span> start shipping <span className="text-primary">]</span>
            </span>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Install Gambit.
              <br />
              Put it to work today.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              One command. No account required. Gambit runs in your terminal,
              against your code, with your tools.
            </p>

            <div className="flex w-full max-w-md items-center gap-2 border border-border bg-background/70 p-1.5">
              <code className="flex-1 truncate px-2 text-xs text-foreground/80">
                <span className="text-primary">$</span> {installCmd}
              </code>
              <CopyButton value={installCmd} label="install command" />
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
