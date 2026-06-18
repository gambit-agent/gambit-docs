import {
  Blocks,
  Brain,
  Network,
  PlugZap,
  Route,
  ShieldCheck,
  Wrench,
  Workflow,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { SectionHeading } from "@/components/site/section"

type Feature = {
  icon: LucideIcon
  title: string
  description: string
  span: string
  accent?: boolean
}

const features: Feature[] = [
  {
    icon: Network,
    title: "Parallel subagents",
    description:
      "Fan out research, implementation, and review across delegated agents that run concurrently. Every result synthesized before you move on.",
    span: "lg:col-span-3 lg:row-span-2",
    accent: true,
  },
  {
    icon: PlugZap,
    title: "MCP, any server",
    description:
      "Connect external tools and resources. List, read, and call MCP capabilities directly — and manage servers from config.",
    span: "lg:col-span-3",
  },
  {
    icon: Wrench,
    title: "A real tool belt",
    description:
      "Read, search, patch, run shell, spawn agents, and more — verified before it reports done.",
    span: "lg:col-span-3",
  },
  {
    icon: Workflow,
    title: "Deterministic workflows",
    description:
      "Orchestrate multi-agent work with a JS harness — phase, parallel, pipeline, and structured outputs.",
    span: "lg:col-span-2",
  },
  {
    icon: Blocks,
    title: "Composable skills",
    description:
      "Installable capabilities from SKILL.md files, scoped to project or user.",
    span: "lg:col-span-2",
  },
  {
    icon: Brain,
    title: "Persistent memory",
    description:
      "Durable, typed context that survives across turns and sessions.",
    span: "lg:col-span-2",
  },
  {
    icon: ShieldCheck,
    title: "Permissions first",
    description:
      "Respects your data and asks only when a decision truly blocks progress.",
    span: "lg:col-span-3",
  },
  {
    icon: Route,
    title: "Plan, then execute",
    description:
      "Explores read-only, writes a plan, and waits for your approval before touching code.",
    span: "lg:col-span-3",
  },
]

function BentoCard({ feature }: { feature: Feature }) {
  const Icon = feature.icon
  return (
    <div
      className={cn(
        "group relative flex flex-col gap-3 overflow-hidden border border-border bg-card/50 p-5 transition-all duration-300",
        "hover:border-primary/40 hover:bg-card/80",
        feature.span,
      )}
    >
      {/* hover glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 size-32 glow-primary opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-60" />

      <div className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center border border-border bg-background text-primary transition-colors group-hover:border-primary/40">
          <Icon className="size-4" />
        </span>
        {feature.accent ? (
          <span className="text-[10px] font-medium uppercase tracking-wider text-primary">
            flagship
          </span>
        ) : null}
      </div>

      <h3 className="font-heading text-base font-semibold tracking-tight">
        {feature.title}
      </h3>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {feature.description}
      </p>

      {feature.accent ? <ParallelVisual /> : null}
    </div>
  )
}

function ParallelVisual() {
  const agents = [
    { label: "explorer", note: "read-only" },
    { label: "worker", note: "edits" },
    { label: "worker", note: "edits" },
    { label: "reviewer", note: "verify" },
  ]
  return (
    <div className="mt-auto pt-4">
      <div className="grid grid-cols-4 gap-2">
        {agents.map((a, i) => (
          <div
            key={i}
            className="flex flex-col items-center gap-1.5 border border-border bg-background/60 p-2 text-center"
          >
            <span className="size-2 bg-primary/70" />
            <span className="text-[10px] font-medium">{a.label}</span>
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
              {a.note}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-2 text-[10px] uppercase tracking-wider text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        synthesized
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  )
}

export function FeaturesBento() {
  return (
    <section id="features" className="relative scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          kicker="capabilities"
          title="One agent, a full workshop of tools"
          description="Gambit isn't a chat box. It's an agent with hands — equipped to explore, edit, run, verify, and orchestrate across your whole codebase."
        />

        <div className="mt-12 grid auto-rows-[minmax(150px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {features.map((f) => (
            <BentoCard key={f.title} feature={f} />
          ))}
        </div>
      </div>
    </section>
  )
}
