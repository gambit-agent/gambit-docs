import { Compass, PenLine, ShieldCheck } from "lucide-react"

import { SectionHeading } from "@/components/site/section"

const steps = [
  {
    phase: "Prompt",
    icon: PenLine,
    title: "Describe the task",
    description:
      "Tell Gambit what you want in plain language. It reads the relevant files and searches the codebase for facts before guessing.",
  },
  {
    phase: "Plan",
    icon: Compass,
    title: "Explore & plan",
    description:
      "For complex work it enters Plan mode — read-only exploration, a written plan, and your approval before a single line changes.",
  },
  {
    phase: "Verify",
    icon: ShieldCheck,
    title: "Execute & verify",
    description:
      "Edits land as targeted patches. Commands and tests run in your shell. Gambit verifies, then reports only what matters.",
  },
]

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-24 border-y border-border/60 bg-muted/20 py-20 sm:py-28"
    >
      <div className="bg-dots pointer-events-none absolute inset-0 -z-10 opacity-30" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          align="center"
          kicker="how it works"
          title="From prompt to pull request"
          description="A tight loop: understand, plan, do, verify. No black box — every action is a tool call you can see."
          className="mx-auto items-center"
        />

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => {
            const Icon = s.icon
            return (
              <div key={s.phase} className="relative">
                <div className="flex h-full flex-col gap-4 border border-border bg-card/60 p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium tracking-wider text-primary uppercase">
                      {s.phase}
                    </span>
                    <Icon className="size-5 text-muted-foreground" />
                  </div>
                  <h3 className="font-heading text-base font-semibold tracking-tight">
                    {s.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {s.description}
                  </p>
                </div>
                {i < steps.length - 1 ? (
                  <div className="absolute top-1/2 -right-2 z-10 hidden -translate-y-1/2 md:block">
                    <span className="text-primary">→</span>
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
