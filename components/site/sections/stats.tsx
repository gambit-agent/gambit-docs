const stats = [
  { value: "8+", label: "built-in tools" },
  { value: "∞", label: "MCP servers" },
  { value: "20", label: "parallel agents" },
  { value: "0", label: "vendor lock-in" },
]

export function Stats() {
  return (
    <section className="relative overflow-hidden py-16">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-72 w-[44rem] -translate-x-1/2 -translate-y-1/2 glow-primary blur-3xl opacity-50" />
      </div>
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
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
