import { cn } from "@/lib/utils"

export type TerminalLine = {
  kind?: "prompt" | "tool" | "out" | "ok" | "warn" | "muted" | "text"
  text: string
}

function LineColor({ kind = "text" }: { kind?: TerminalLine["kind"] }) {
  switch (kind) {
    case "prompt":
      return "text-primary"
    case "tool":
      return "text-foreground"
    case "ok":
      return "text-primary"
    case "warn":
      return "text-destructive"
    case "muted":
      return "text-muted-foreground"
    case "out":
      return "text-muted-foreground"
    default:
      return "text-foreground/90"
  }
}

export function Terminal({
  title = "gambit",
  className,
  lines,
  cursor = true,
  children,
}: {
  title?: string
  className?: string
  lines?: TerminalLine[]
  cursor?: boolean
  children?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "overflow-hidden border border-border bg-card/80 shadow-2xl shadow-black/20 backdrop-blur",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-2">
        <span className="size-2.5 bg-primary/80" />
        <span className="size-2.5 border border-muted-foreground/40" />
        <span className="size-2.5 border border-muted-foreground/40" />
        <span className="ml-2 text-[11px] uppercase tracking-wider text-muted-foreground">
          {title}
        </span>
      </div>
      <div className="space-y-1 p-4 font-mono text-xs leading-relaxed">
        {lines?.map((line, i) => (
          <div key={i} className="flex gap-2">
            {line.kind === "prompt" ? (
              <span className="select-none text-primary">❯</span>
            ) : null}
            <span className={cn("min-w-0 break-words", LineColor({ kind: line.kind }))}>
              {line.text}
            </span>
          </div>
        ))}
        {children}
        {cursor ? (
          <div className="flex items-center gap-2 pt-0.5">
            <span className="select-none text-primary">❯</span>
            <span className="inline-block h-3.5 w-2 animate-blink bg-primary" />
          </div>
        ) : null}
      </div>
    </div>
  )
}
