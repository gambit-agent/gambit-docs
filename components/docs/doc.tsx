import { cn } from "@/lib/utils"
import { CopyButton } from "@/components/site/copy-button"

export function DocHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string
  title: string
  description?: string
}) {
  return (
    <header className="flex flex-col gap-3 border-b border-border/60 pb-6">
      {eyebrow ? (
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          <span className="text-primary">[</span> {eyebrow} <span className="text-primary">]</span>
        </span>
      ) : null}
      <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h1>
      {description ? (
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">
          {description}
        </p>
      ) : null}
    </header>
  )
}

export function H2({
  id,
  children,
}: {
  id?: string
  children: React.ReactNode
}) {
  return (
    <h2
      id={id}
      className="scroll-mt-24 font-heading text-xl font-semibold tracking-tight"
    >
      {children}
    </h2>
  )
}

export function H3({
  id,
  children,
}: {
  id?: string
  children: React.ReactNode
}) {
  return (
    <h3
      id={id}
      className="scroll-mt-24 font-heading text-base font-semibold tracking-tight"
    >
      {children}
    </h3>
  )
}

export function P({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm leading-relaxed text-foreground/90">{children}</p>
  )
}

export function Muted({ children }: { children: React.ReactNode }) {
  return <span className="text-muted-foreground">{children}</span>
}

export function UL({ children }: { children: React.ReactNode }) {
  return (
    <ul className="flex flex-col gap-2 text-sm text-foreground/90">{children}</ul>
  )
}

export function LI({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-1.5 size-1.5 shrink-0 bg-primary" />
      <span className="min-w-0">{children}</span>
    </li>
  )
}

export function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="border border-border bg-muted/50 px-1.5 py-0.5 text-[0.85em] text-foreground">
      {children}
    </code>
  )
}

export function CodeBlock({
  code,
  lang,
  filename,
}: {
  code: string
  lang?: string
  filename?: string
}) {
  return (
    <div className="overflow-hidden border border-border bg-card/60">
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-1.5">
        <span className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted-foreground">
          <span className="size-2 bg-primary/70" />
          {filename ?? lang ?? "code"}
        </span>
        <CopyButton value={code} label={filename ?? "code"} className="h-6 px-1.5" />
      </div>
      <pre className="overflow-x-auto p-4 text-xs leading-relaxed">
        <code className="font-mono text-foreground/90">{code}</code>
      </pre>
    </div>
  )
}

export function Callout({
  variant = "info",
  title,
  children,
}: {
  variant?: "info" | "tip" | "warn"
  title?: string
  children: React.ReactNode
}) {
  const styles = {
    info: "border-border bg-muted/30",
    tip: "border-primary/30 bg-primary/5",
    warn: "border-destructive/30 bg-destructive/5",
  }[variant]

  const label = {
    info: "note",
    tip: "tip",
    warn: "warning",
  }[variant]

  return (
    <div className={cn("flex flex-col gap-1.5 border p-4", styles)}>
      <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {title ?? label}
      </span>
      <div className="text-sm leading-relaxed text-foreground/90">{children}</div>
    </div>
  )
}

export function Steps({ children }: { children: React.ReactNode }) {
  return <ol className="flex flex-col gap-6">{children}</ol>
}

export function Step({
  n,
  title,
  children,
}: {
  n: number
  title: string
  children: React.ReactNode
}) {
  return (
    <li className="relative flex gap-4">
      <span className="grid size-7 shrink-0 place-items-center border border-primary/40 bg-primary/10 text-xs font-semibold text-primary">
        {n}
      </span>
      <div className="flex flex-col gap-2 pt-0.5">
        <p className="font-heading text-sm font-semibold">{title}</p>
        <div className="text-sm leading-relaxed text-muted-foreground">
          {children}
        </div>
      </div>
    </li>
  )
}
