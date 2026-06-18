import { Check } from "lucide-react"

import { SectionHeading } from "@/components/site/section"
import { Terminal, type TerminalLine } from "@/components/site/terminal"

const run: TerminalLine[] = [
  { kind: "muted", text: "# task: add a rate limiter to the api and verify" },
  { kind: "prompt", text: "add rate limiting to /api and run the suite" },
  { kind: "tool", text: "→ searchFiles  \"rate.?limit|throttle\"" },
  { kind: "out", text: "  no existing implementation found" },
  { kind: "tool", text: "→ readFile  lib/middleware.ts" },
  { kind: "tool", text: "→ writeFile  lib/rate-limit.ts" },
  { kind: "ok", text: "✓ created lib/rate-limit.ts (+44)" },
  { kind: "tool", text: "→ patchFile  app/api/[[...route]].ts" },
  { kind: "ok", text: "✓ wired middleware (+6 / −1)" },
  { kind: "tool", text: "→ executeShell  bun test" },
  { kind: "ok", text: "✓ 142 passed · 0 failed (3.4s)" },
  { kind: "tool", text: "→ runAgents  [lint, types]" },
  { kind: "ok", text: "✓ clean — no errors" },
  { kind: "muted", text: "ready. 3 files changed, branch: feat/rate-limit" },
]

const points = [
  "Targets exact files — never blows away unrelated code",
  "Runs your real test suite and shell to verify",
  "Spawns review agents to lint and type-check in parallel",
  "Summarizes the diff and next steps when it's done",
]

export function AgentDemo() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              kicker="see it in action"
              title="It does the boring, careful parts"
              description="Gambit chains tool calls the way you would — search, read, edit, run, verify — then hands you a clean result instead of a wall of guesses."
            />
            <ul className="mt-8 space-y-3">
              {points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-sm">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center bg-primary/15 text-primary">
                    <Check className="size-3" />
                  </span>
                  <span className="text-muted-foreground">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <div className="pointer-events-none absolute -inset-4 -z-10 glow-primary opacity-40 blur-2xl" />
            <Terminal
              title="gambit — feat/rate-limit"
              lines={run}
              className="lg:-rotate-[0.4deg]"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
