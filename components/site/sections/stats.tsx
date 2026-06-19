import {
  builtInThemeCount,
  coreToolCount,
  runAgentsLimit,
  supportedPlatforms,
} from "@/lib/gambit"

const stats = [
  { value: `${coreToolCount}`, label: "core tools" },
  { value: `${builtInThemeCount}`, label: "built-in themes" },
  { value: `${runAgentsLimit}`, label: "agents per batch" },
  { value: `${supportedPlatforms.length}`, label: "release targets" },
]

export function Stats() {
  return (
    <section className="relative overflow-hidden py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-px overflow-hidden border border-border bg-border md:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col items-center gap-1 bg-background/80 p-8 text-center"
            >
              <span className="font-heading text-4xl font-semibold text-primary sm:text-5xl">
                {s.value}
              </span>
              <span className="text-[11px] tracking-wider text-muted-foreground uppercase">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
