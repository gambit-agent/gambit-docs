import { cn } from "@/lib/utils"

export function Logo({
  className,
  withWordmark = true,
}: {
  className?: string
  withWordmark?: boolean
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        aria-hidden
        className="relative grid size-6 place-items-center border border-primary/40 bg-primary/10"
      >
        <span className="size-2 bg-primary" />
        <span className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent" />
      </span>
      {withWordmark ? (
        <span className="text-sm font-semibold tracking-tight">Gambit</span>
      ) : null}
    </span>
  )
}
