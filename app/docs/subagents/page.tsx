import type { Metadata } from "next"

import {
  Callout,
  CodeBlock,
  DocHeader,
  H2,
  H3,
  InlineCode,
  LI,
  P,
  UL,
} from "@/components/docs/doc"
import { defaultDelegationDepth, runAgentsLimit } from "@/lib/gambit"

export const metadata: Metadata = {
  title: "Subagents",
  description:
    "Delegate work to subagents and run research, implementation, and review in parallel.",
}

export default function SubagentsPage() {
  return (
    <>
      <DocHeader
        eyebrow="core"
        title="Subagents"
        description="When a task has independent pieces, Gambit delegates to subagents — running them in parallel and synthesizing the results."
      />

      <P>
        A subagent is a focused Gambit instance with its own scope, prompt, and
        role. Use it for substantial independent work: researching a part of the
        codebase, implementing an isolated module, or reviewing a change.
      </P>

      <H2 id="spawn-vs-run">spawn vs. run</H2>
      <UL>
        <LI>
          <InlineCode>spawnAgent</InlineCode> — start one delegated agent. Runs
          in the foreground by default, or in the background with a task id.
        </LI>
        <LI>
          <InlineCode>runAgents</InlineCode> — run several agents concurrently
          and wait for <em>all</em> results before continuing. The current batch
          limit is <InlineCode>{runAgentsLimit}</InlineCode> agents.
        </LI>
      </UL>
      <Callout variant="info" title="nesting">
        Nested delegated-agent launches default to a max depth of{" "}
        <InlineCode>{defaultDelegationDepth}</InlineCode>. Override it with{" "}
        <InlineCode>GAMBIT_MAX_DELEGATION_DEPTH</InlineCode> when needed.
      </Callout>

      <H2 id="roles">Roles</H2>
      <P>Each subagent gets a role that shapes its permissions and behavior:</P>
      <UL>
        <LI>
          <InlineCode>explorer</InlineCode> — read-only. Ideal for research,
          audits, and gathering context.
        </LI>
        <LI>
          <InlineCode>worker</InlineCode> — can edit and run shell. For
          implementation tasks.
        </LI>
        <LI>
          <InlineCode>default</InlineCode> — the broad default tool set.
        </LI>
      </UL>

      <H2 id="when-to-delegate">When to delegate</H2>
      <UL>
        <LI>Parallel research across an unfamiliar codebase</LI>
        <LI>
          Independent implementation tracks that can proceed simultaneously
        </LI>
        <LI>Adversarial review — one agent implements, another verifies</LI>
        <LI>Repeated checks across many files or modules</LI>
      </UL>

      <Callout variant="warn" title="scope matters">
        Give each subagent clear scope, relevant file paths, constraints, and
        the expected output. Vague prompts lead to overlapping or wasted work.
      </Callout>

      <H2 id="example">Example</H2>
      <P>
        A common pattern: fan out research and review across agents, then
        synthesize. Here&apos;s how that looks conceptually:
      </P>
      <CodeBlock
        filename="concept"
        code={`// Run several agents concurrently and wait for all results.
runAgents([
  {
    description: "Audit auth flows",
    role: "explorer",
    prompt: "Read-only audit of app/auth/**. List every entry point and any missing checks.",
  },
  {
    description: "Implement rate limiter",
    role: "worker",
    prompt: "Add a token-bucket limiter to lib/rate-limit.ts. Keep it framework-agnostic.",
  },
  {
    description: "Review the diff",
    role: "explorer",
    prompt: "Verify the rate limiter handles concurrency and rejects bad input. Report gaps.",
  },
])`}
      />

      <H3 id="tips">Tips</H3>
      <UL>
        <LI>
          Prefer <InlineCode>runAgents</InlineCode> when you need every result
          before moving on.
        </LI>
        <LI>
          Use <InlineCode>explorer</InlineCode> for anything that shouldn&apos;t
          modify files.
        </LI>
        <LI>
          For structured, deterministic orchestration, reach for a{" "}
          <InlineCode>workflow</InlineCode> instead.
        </LI>
      </UL>
    </>
  )
}
