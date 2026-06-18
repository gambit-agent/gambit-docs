const stack = [
  "Git",
  "GitHub",
  "MCP",
  "Next.js",
  "TypeScript",
  "Bun",
  "Node",
  "PostgreSQL",
  "Vite",
  "Tailwind",
  "Vercel",
  "Docker",
]

export function LogoStrip() {
  const items = [...stack, ...stack]
  return (
    <section className="border-y border-border/60 bg-muted/20 py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="mb-5 text-center text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          Works with your stack
        </p>
        <div className="relative overflow-hidden mask-fade-x">
          <ul className="flex w-max animate-marquee items-center gap-10">
            {items.map((name, i) => (
              <li
                key={`${name}-${i}`}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground/70"
              >
                <span className="size-1.5 bg-primary/50" />
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
